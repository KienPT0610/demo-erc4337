// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "./MySmartWallet.sol";

contract WalletFactory {
    MySmartWallet public immutable accountImplementation;

    constructor(IEntryPoint _entryPoint) {
        accountImplementation = new MySmartWallet(_entryPoint);
    }

    // SỬA: Dùng assembly thay vì OpenZeppelin Create2
    function createAccount(address owner, uint256 salt) external returns (MySmartWallet ret) {
        address addr = getAddress(owner, salt);
        uint256 codeSize = addr.code.length;
        
        // Nếu account đã tồn tại, trả về luôn địa chỉ đó
        if (codeSize > 0) {
            return MySmartWallet(payable(addr));
        }

        bytes memory bytecode = _getBytecode(owner);
        
        // Dùng Assembly để tránh lỗi SELFBALANCE
        assembly {
            // create2(value, offset, length, salt)
            ret := create2(0, add(bytecode, 0x20), mload(bytecode), salt)
        }
        
        require(address(ret) != address(0), "Create2 failed");
    }

    function getAddress(address owner, uint256 salt) public view returns (address) {
        bytes memory bytecode = _getBytecode(owner);
        
        bytes32 hash = keccak256(
            abi.encodePacked(
                bytes1(0xff),
                address(this),
                bytes32(salt),
                keccak256(bytecode)
            )
        );
        
        return address(uint160(uint256(hash)));
    }

    // Tách logic tạo bytecode ra hàm riêng để tái sử dụng, tránh lệch code giữa create và getAddress
    function _getBytecode(address owner) internal view returns (bytes memory) {
        return abi.encodePacked(
            type(ERC1967Proxy).creationCode,
            abi.encode(
                address(accountImplementation),
                abi.encodeWithSelector(MySmartWallet.initialize.selector, owner)
            )
        );
    }
}