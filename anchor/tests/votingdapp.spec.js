const anchor = require("@coral-xyz/anchor");
const { startAnchor } = require("solana-bankrun");
const { BankrunProvider } = require("anchor-bankrun");
const { Program } = require("@coral-xyz/anchor");
const { Keypair, PublicKey } = require("@solana/web3.js");
const IDL = require("../target/idl/votingdapp.json");

const votingaddress = new PublicKey("JAVuBXeBZqXNtS73azhBDAoYaaAFfo4gWXoZe2e7Jf8H");

describe("Voting", () => {
  let context;
  let provider;
  let votingProgram;
  beforeAll(async()=>{
    context = await startAnchor("", [{ name: "votingdapp", programId: votingaddress }], []);
    provider = new BankrunProvider(context);
    votingProgram = new Program(IDL, provider);
  })
  test("Initialize Poll", async () => {
   

    await votingProgram.methods.initializePoll(
      new anchor.BN(1),
      "What is your favourite color?",
      new anchor.BN(0),
      new anchor.BN(1821248480)
    ).rpc();

    const [pollAddress] = PublicKey.findProgramAddressSync(
        [new anchor.BN(1).toArrayLike(Buffer, 'le', 8)],
        votingaddress
    );

    const poll = await votingProgram.account.poll.fetch(pollAddress);
    expect(poll.pollId.toNumber()).toBe(1);
    expect(poll.description).toBe("What is your favourite color?");
    expect(poll.pollStart.toNumber()).toBeLessThan(poll.pollEnd.toNumber())
  });

  test("Initialize Candidate", async()=>{
   

    await votingProgram.methods.initializeCandidate(
      "Ravi Sorathiya",
      new anchor.BN(1)
    ).rpc();

    const [candidateAddress] = await PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer, 'le', 8),Buffer.from("Ravi Sorathiya")],
      votingaddress
    )

    const candidate = await votingProgram.account.candidate.fetch(candidateAddress);
    expect(candidate.candidateName).toBe("Ravi Sorathiya");
    expect(candidate.candidateVotes.toNumber()).toBe(0);
  })

  test("vote", async()=>{
    await votingProgram.methods.vote(
      "Ravi Sorathiya",
      new anchor.BN(1)
    ).rpc();

   const [candidateAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer, 'le', 8),Buffer.from("Ravi Sorathiya")],
      votingaddress
    )
    const candidate = await votingProgram.account.candidate.fetch(candidateAddress);
    console.log(candidate)
    expect(candidate.candidateName).toBe("Ravi Sorathiya");
    expect(candidate.candidateVotes.toNumber()).toBe(1);
  })
});
