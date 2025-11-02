// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, euint256, ebool, externalEuint32, externalEuint256} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title PrivateMatch – Encrypted matching using FHEVM
/// @notice Stores encrypted user profiles and computes mutual match in ciphertext; only reveals success to both parties
/// @dev Uses FHEVM for fully homomorphic encryption operations
contract PrivateMatch is ZamaEthereumConfig {
    struct EncProfile {
        euint32 age;
        euint32 minAge;
        euint32 maxAge;
        euint256 interests; // bitset up to 256 interests
        bool exists;
    }

    mapping(address => EncProfile) private profiles;
    mapping(address => mapping(address => bool)) private expressed; // plain intent flags
    mapping(address => mapping(address => ebool)) private lastMatch; // encrypted minimal outcome per ordered pair

    event ProfileRegistered(address indexed user);
    event ProfileUpdated(address indexed user);
    event InterestExpressed(address indexed from, address indexed to);
    event MatchComputed(address indexed from, address indexed to, bytes32 matchHandle);

    function _setProfile(
        externalEuint32 ageExt,
        externalEuint32 minAgeExt,
        externalEuint32 maxAgeExt,
        externalEuint256 interestsExt,
        bytes calldata inputProof
    ) internal {
        euint32 age = FHE.fromExternal(ageExt, inputProof);
        euint32 minAge = FHE.fromExternal(minAgeExt, inputProof);
        euint32 maxAge = FHE.fromExternal(maxAgeExt, inputProof);
        euint256 interests = FHE.fromExternal(interestsExt, inputProof);

        profiles[msg.sender] = EncProfile({age: age, minAge: minAge, maxAge: maxAge, interests: interests, exists: true});

        // Allow contract to reuse updated ciphertexts and allow owner to decrypt their own stored values if ever exposed via views
        FHE.allowThis(age);
        FHE.allowThis(minAge);
        FHE.allowThis(maxAge);
        FHE.allowThis(interests);
        FHE.allow(age, msg.sender);
        FHE.allow(minAge, msg.sender);
        FHE.allow(maxAge, msg.sender);
        FHE.allow(interests, msg.sender);
        
        emit ProfileRegistered(msg.sender);
    }

    /// @notice Register encrypted profile (age/min/max/interests) from packed external input
    /// @param ageExt encrypted age handle
    /// @param minAgeExt encrypted min age handle
    /// @param maxAgeExt encrypted max age handle
    /// @param interestsExt encrypted interests bitset handle
    /// @param inputProof input proof for all handles
    function registerProfile(
        externalEuint32 ageExt,
        externalEuint32 minAgeExt,
        externalEuint32 maxAgeExt,
        externalEuint256 interestsExt,
        bytes calldata inputProof
    ) external {
        _setProfile(ageExt, minAgeExt, maxAgeExt, interestsExt, inputProof);
    }

    /// @notice Update encrypted profile fields using same packing semantics as register
    function updateProfile(
        externalEuint32 ageExt,
        externalEuint32 minAgeExt,
        externalEuint32 maxAgeExt,
        externalEuint256 interestsExt,
        bytes calldata inputProof
    ) external {
        require(profiles[msg.sender].exists, "NO_PROFILE");
        _setProfile(ageExt, minAgeExt, maxAgeExt, interestsExt, inputProof);
        emit ProfileUpdated(msg.sender);
    }

    /// @notice Express interest to a peer (plain flag; does not reveal encrypted preferences)
    function expressInterest(address peer) external {
        require(peer != msg.sender, "SELF");
        require(profiles[msg.sender].exists && profiles[peer].exists, "MISSING_PROFILE");
        expressed[msg.sender][peer] = true;
        emit InterestExpressed(msg.sender, peer);
    }

    /// @notice Compute mutual match on encrypted data if both sides expressed interest; returns encrypted boolean
    /// @dev Only when both sides expressed interest, we compute and authorize the result to both parties
    function computeAndRevealIfMutual(address peer) external {
        require(peer != msg.sender, "SELF");
        require(expressed[msg.sender][peer] && expressed[peer][msg.sender], "NOT_MUTUAL");
        EncProfile storage a = profiles[msg.sender];
        EncProfile storage b = profiles[peer];
        require(a.exists && b.exists, "MISSING_PROFILE");

        // Age preference: b.age within a[minAge, maxAge] AND a.age within b[minAge, maxAge]
        ebool bGeMinA = FHE.ge(b.age, a.minAge);
        ebool bLeMaxA = FHE.le(b.age, a.maxAge);
        ebool aGeMinB = FHE.ge(a.age, b.minAge);
        ebool aLeMaxB = FHE.le(a.age, b.maxAge);
        ebool ageOkA = FHE.and(bGeMinA, bLeMaxA);
        ebool ageOkB = FHE.and(aGeMinB, aLeMaxB);

        // Interests overlap (non-zero intersection)
        euint256 inter = FHE.and(a.interests, b.interests);
        ebool hasOverlap = FHE.ne(inter, FHE.asEuint256(0));

        // Final match = ageOkA && ageOkB && hasOverlap
        ebool tmp = FHE.and(ageOkA, ageOkB);
        ebool matched = FHE.and(tmp, hasOverlap);

        // Authorize both parties to decrypt the result
        FHE.allow(matched, msg.sender);
        FHE.allow(matched, peer);
        FHE.allowThis(matched);

        lastMatch[msg.sender][peer] = matched;
        
        // Emit event for history tracking (match handle stored in mapping, can query via getLastMatch)
        emit MatchComputed(msg.sender, peer, bytes32(0)); // Placeholder - actual handle in mapping
    }

    /// @notice Returns the last computed encrypted match result for msg.sender with a peer
    function getLastMatch(address peer) external view returns (ebool) {
        return lastMatch[msg.sender][peer];
    }

    /// @notice Check if both parties have expressed interest (for UI validation)
    function isMutualInterest(address peer) external view returns (bool) {
        return expressed[msg.sender][peer] && expressed[peer][msg.sender];
    }

    /// @notice Check if the caller has expressed interest to a peer
    function hasExpressedInterest(address peer) external view returns (bool) {
        return expressed[msg.sender][peer];
    }

    /// @notice Get list of addresses that have expressed interest to the caller (for history)
    /// @dev Returns a limited list - for full history, query events
    function getExpressedInterestList() external view returns (address[] memory) {
        // Note: This is a simplified version - in production, you'd query events instead
        // This requires iterating, which has gas limits
        return new address[](0); // Placeholder - use event queries instead
    }
}


