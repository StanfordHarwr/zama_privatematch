import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ethers, fhevm } from "hardhat";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

describe("PrivateMatch", function () {
  let alice: HardhatEthersSigner;
  let bob: HardhatEthersSigner;
  let contractAddress: string;

  before(async function () {
    const signers = await ethers.getSigners();
    alice = signers[0];
    bob = signers[1];
  });

  beforeEach(async function () {
    if (!fhevm.isMock) {
      console.warn("This test suite runs only on mock FHEVM (localhost hardhat)");
      this.skip();
    }
    // Deploy fresh contract instance for each test

    const factory = await ethers.getContractFactory("PrivateMatch");
    const c = await factory.deploy();
    contractAddress = await c.getAddress();
  });

  it("should perform encrypted mutual match and reveal success to both parties", async function () {
    const c = await ethers.getContractAt("PrivateMatch", contractAddress);

    // Interests bitset: set bit 5 (value = 1 << 5)
    const interests = 1n << 5n;

    // Alice profile: age 25, prefer [22, 30]
    const encA = await fhevm
      .createEncryptedInput(contractAddress, alice.address)
      .add32(25)
      .add32(22)
      .add32(30)
      .add256(interests)
      .encrypt();

    // Bob profile: age 26, prefer [24, 35]
    const encB = await fhevm
      .createEncryptedInput(contractAddress, bob.address)
      .add32(26)
      .add32(24)
      .add32(35)
      .add256(interests)
      .encrypt();

    // Register profiles
    await (await c.connect(alice).registerProfile(encA.handles[0], encA.handles[1], encA.handles[2], encA.handles[3], encA.inputProof)).wait();
    await (await c.connect(bob).registerProfile(encB.handles[0], encB.handles[1], encB.handles[2], encB.handles[3], encB.inputProof)).wait();

    // Express mutual interest
    await (await c.connect(alice).expressInterest(bob.address)).wait();
    await (await c.connect(bob).expressInterest(alice.address)).wait();

    // Compute and reveal (encrypted boolean)
    const tx = await c.connect(alice).computeAndRevealIfMutual(bob.address);
    await tx.wait();

    const matchedEnc = await c.connect(alice).getLastMatch(bob.address);
    const matched = await fhevm.userDecryptEbool(matchedEnc, contractAddress, alice);
    expect(matched).to.eq(true);
  });
});


