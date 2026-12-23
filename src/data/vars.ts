import type { VarMap } from '../model/notation'

/** Variables that mean the same in the whole paper. */
export const globalVars: VarMap = {
  '\\varrho': 'gasLeft', '\\gascounter': 'gasLeft',
  '\\varphi': 'registers', '\\registers': 'registers',
  '\\mu': 'memory', '\\memory': 'memory',
  '\\imath': 'pc',
  '\\varepsilon': 'exitReason', '\\execst': 'exitReason',
  '\\H': 'header', '\\theheader': 'header',
  '\\bar \\varrho': 'gasCharged',
  // State components are definitions; a bare letter links to them.
  '\\sigma': '\\R{state.sigma}', '\\gamma': '\\R{state.gamma}', '\\eta': '\\R{state.eta}', '\\kappa': '\\R{state.kappa}', '\\lambda': '\\R{state.lambda}',
  '\\iota': '\\R{state.iota}', '\\rho': '\\R{state.rho}', '\\beta': '\\R{state.recentHistory}', '\\gamma_P': '\\R{state.gamma.pending}', '\\gamma_S': '\\R{state.gamma.sealer}', '\\gamma_Z': '\\R{state.gamma.root}', '\\gamma_A': '\\R{state.gamma.accumulator}',
  '\\imXY': 'contexts', '\\imX': 'context', '\\imY': 'checkpointed', '\\context': 'context',
  '\\pvm¬module¬map': 'modules', '\\segoff': 'exportOffset', '\\jam¬blob': 'serviceBlob',
}

/**
 * Readable names for the parameters and local letters of each definition,
 * names ours. One line per definition: `letter=name`, where **x is a bold
 * letter, ^x a Fraktur one, ~x one under a bar or tilde, and x_y a letter
 * with that fixed subscript. A local definition inherits its owner's names.
 * Plain counting letters (i, j, n, …) stay letters unless named here.
 */
const table = String.raw`
instr.*: \varphi_A=valueA \varphi_B=valueB \varphi_D=valueD r_A=registerA r_B=registerB r_D=registerD r=registerIndex \nu_X=immediateX \nu_Y=immediateY \nu=immediate l_X=lengthX l_Y=lengthY l=length a=dividend b=divisor x=result A=A B=B D=D Y=Y X=X
set.B: m=from
fn.decode: l=length
fn.isTicketed: A=ancestor
fn.encodeLength: K=Key V=Value
fn.subIfNone: a=candidates
fn.powerset: **s=set **t=subset
fn.len: **s=collection
op.map: f=function **s=collection x=element S=Source
rel.disjoint: A=left B=right
fn.optional: A=set
set.N: a=from b=to L=Length C=Core
set.Z: a=from b=to
op.mod: a=dividend b=divisor
set.dict: K=Key V=Value **d=dict v=value k=key
set.kv: **p=pair K=Key v=value V=Value k=key
fn.dictLookup: **d=dict v=value K=Key V=Value k=key
fn.dictRemove: **d=dict **s=removed v=value K=Key k=key V=Value
fn.keys: **d=dict v=value K=Key V=Value k=key
fn.values: **d=dict v=value V=Value K=Key k=key
fn.dictUnion: **d=left **e=right K=Key V=Value
set.tuple: A=First B=Second a=first b=second t=tuple
set.seq: m=size N=sizes
fn.seqIndex: **s=seq
fn.cyclic: **s=seq
fn.last: **s=seq
op.seqBuild: f=function **x=source **y=other S=Source R=Other
fn.orderBy: f=key X=items K=Key y=value S=Result
fn.orderUniqBy: f=key X=items K=Key
rel.seqLess: **x=left **y=right
op.concat: **x=left **y=right m=leftSize
op.concatAll: **x=seqs
op.append: **x=seq
fn.take: **s=seq
fn.takeLast: **s=seq
fn.transpose: **x=rows m=count S=Other
fn.seqMinus: **s=seq v=value
fn.except: **y=result **x=original v=value c=component R=Record K=Key V=Value
set.bitstring: s=length
fn.bits: **o=octets
op.not: **b=bits b=bit
fn.blakeMany: f=function
set.edSignature: m=message k=publicKey
fn.edSign: m=message k=keyPair
set.bsSignature: m=message k=publicKey x=context
set.ringProof: r=ringRoot m=message x=context
fn.vrfOutput: m=message x=context
set.blsSignature: m=message k=publicKey
fn.bsSign: m=message k=keyPair x=context
fn.blsSign: m=message k=keyPair
header.epochMark: **k=nextKeys k=validator
header.winnersMark: c=complete
header.offendersMark: c=culprit f=fault
header.extrinsicHash.a: **a=parts
header.extrinsicHash.p: s=service **d=preimage
header.extrinsicHash.g: g=guarantee
fn.parent: h=parentHeader
set.ancestors: h=ancestor
fn.encodeEpochMark: **k=nextKeys
set.valCount: c=cores
fn.Phi: **k=validators k=validator
state.gamma.root.next: **b=ringKeys k=validator
pred.sealValid: c=context
pred.vrfValid: c=context
state.gamma.sealer.next: c=contestComplete
fn.outsideIn: **s=tickets
fn.fallbackKeys: r=entropy **k=validators j=picks
state.gamma.accumulator.next: **a=earlierTickets x=ticket
state.recentHistory.next: **e=entry
state.recentHistory.next.p: g=guarantee
state.accOutLog.next.s: s=service h=output
state.authPool.next: c=core q=added
fn.authPoolUsed: **s=pool c=core g=guarantee
fn.mmrAppend: **r=range l=leaf H=hashFn n=height
fn.mmrAppend.P: **r=range l=leaf H=hashFn n=height
fn.mmrAppend.R: **s=seq v=value i=index
fn.mmrEncode: **b=range x=peak
fn.mmrSuperPeak: **h=peaks **b=range
fn.mmrSuperPeak.h: h=peak **b=range
state.delta: s=service **k=key
serviceAccount: **a=account
workItem: **r=report
implications: **x=regular **y=exceptional
const.genesisHeader: \genesisstate=genesisState
serviceAccount.code: **a=account
pred.preimageInvariant: **a=account h=hash **d=preimage
fn.histLookup: **a=account t=atSlot h=hash **l=history x=since y=until z=again
serviceAccount.items: **a=account
serviceAccount.octets: **a=account h=hash z=length x=key y=value
serviceAccount.minBalance: **a=account
fn.effectiveSupervisor: **d=accounts s=service u=supervisor c=recordedSlot
pred.reportDeps: **r=report
pred.reportSize: **r=report **d=digest L=outputSize **l=result
workPackage.authorizer: **p=package
workPackage.authCode: **p=package
pred.packageDeps: **p=package h=packageHash **w=item n=index
pred.packageBandwidth: **p=package **w=item
pred.packageSize: **p=package **w=item S=itemSize h=hash l=length
pred.packageGas: **p=package **w=item
fn.itemToDigest: **w=item **l=result u=gasUsed h=hash z=length
fn.pagedProofs: **s=segments **x=page
fn.computeReport: **p=package c=core **l=segmentRoots v=validators g=authGasUsed **t=authTrace **d=digests ~**e=exports **e=itemExports h=packageHash **w=item r=result u=gasUsed **0=blankExports z=priorOutputs \ell=exportOffset j=itemIndex n=exportCount
pred.srLookupValid: **l=segmentRoots h=packageHash e=exportsRoot **p=package c=core **d=otherRoots v=validators
fn.extrinsicData: **w=item **d=data
fn.segRoot: **l=segmentRoots r=root h=packageHash
fn.importData: **l=segmentRoots **w=item **b=exports r=root n=index
fn.importJustifications: **l=segmentRoots **w=item **b=exports r=root n=index
fn.bundle: **p=package **l=segmentRoots
fn.availSpec: h=packageHash **b=bundle **s=segments v=validators z=pieceSize **c=chunks **x=pair
fn.zeroPad: **x=blob n=multiple
fn.judges: a=epoch
fn.judgmentContext: v=valid
pred.verdictsValid: r=reportHash a=epoch **j=judgments **k=judges v=valid s=signature i=judge
pred.offensesValid: r=reportHash f=offender s=signature **k=allowedKeys v=valid k=key
derived.verdicts: r=reportHash a=epoch **j=judgments
fn.verdictValue: a=epoch **j=judgments t=positive **k=judges v=valid s=signature i=judge
pred.goodVerdictsFaulted: r=reportHash
state.rho.dagger: c=core h=reportHash v=verdict
state.psi.G.next: r=reportHash
state.psi.B.next: r=reportHash
state.psi.W.next: r=reportHash
state.psi.O.next: c=culprit f=fault
pred.assurancesValid: a=assurance v=validator m=message c=core k=publicKey
derived.available: c=core a=assurance
state.rho.ddagger: c=core p=pending r=report
fn.rotate: **c=cores n=shift x=core v=validators
fn.permute: v=validators e=entropy t=time
derived.assignmentsPrev: **k=validators e=entropy t=earlier n=rotation
pred.guaranteesOrdered: **g=guarantee v=validator s=signature
pred.guarantorsValid: **r=report t=slot **a=credentials v=validator s=signature **k=validators **c=cores m=message n=rotation
derived.reporters: **r=report t=slot **a=credentials v=validator s=signature **k=validators k=key **c=cores
derived.incoming: **g=guarantee
pred.reportsOnFreeCores: **r=report
pred.reportsGas: **r=report **d=digest a=account s=service
pred.reportsLoad: **r=report **d=digest
pred.reportsUnique: **p=packageHashes **r=report
pred.anchorsValid: **x=context **X=contexts h=lookupHeader **r=report y=recent
pred.reportsNew: p=packageHash **p=newPackages **q=queued **a=pending **r=report **d=dependencies a=assignment x=earlier
pred.dependenciesKnown: **r=report p=packageHash **p=newPackages b=recent **e=newRoots **s=spec **g=guarantee x=earlier
pred.codeHashesValid: **r=report **d=digest
state.rho.next: c=core **g=guarantee
fn.withDeps: r=report
derived.availNow: r=report
derived.availQueued: r=report
fn.queueEdit: **r=queue **x=accumulated r=report **d=dependencies
fn.packageHashes: **r=reports r=report
fn.accQueue: **r=queue **g=ready **h=blocked r=report
derived.accumulatable: **q=queue **w=waiting m=phase
fn.partitionTransfers: **t=transfers **s=services **d=accounts
fn.partitionTransfers.star: **s=services **i=receivers **d=accounts t=transfer **t=transfers Q=later q=waits d=receiver s=receiver T=partitionFrom
fn.accSeq: g=gasBudget **t=transfers **r=reports **e=state **f=freeGas **b=outputs **u=gasUsages r=report d=digest t=transfer **s=services Q=later s=service u=used i=taken j=laterCount n=workCount x=free
fn.accPar: **e=state **t=transfers **r=reports **f=freeGas **d=accounts **i=staging **q=authQueue **x=privileges **b=outputs **u=gasUsages m=manager v=delegator r=registrar **a=assigners **z=alwaysAccumulate **s=services d=digest t=transfer s=service b=output **m=kept **n=added c=core
fn.accPar.N: **o=result **e=state
fn.accPar.acc: s=service **o=result **y=supervisorResult u=supervisor
fn.accPar.X: s=service
fn.accPar.M: s=service **o=result **y=supervisorResult
fn.selectPrivilege: o=holder a=managersChoice b=holdersChoice
pred.providable: **d=accounts s=service **i=preimage
fn.provide: **d=accounts **p=provisions s=service **i=preimage
fn.accOne: **e=state **t=transfers **r=reports **f=freeGas s=service g=gasLimit **i=inputs U=operands T=transfers t=transfer r=report d=digest **s=spec
derived.accResult: g=gasBudget **e=initialState **z=freeGas x=free **b=outputs **u=gasUsages **t=transfers n=accumulatedCount
state.theta.next: s=service h=output **b=outputs **e=state **u=gasUsages **t=transfers n=accumulatedCount
state.delta.dagger: **e=state **b=outputs **u=gasUsages **t=transfers n=accumulatedCount
state.iota.next: **e=state **b=outputs **u=gasUsages **t=transfers n=accumulatedCount
state.authQueue.next: **e=state **b=outputs **u=gasUsages **t=transfers n=accumulatedCount
state.chi.next: **e=state **b=outputs **u=gasUsages **t=transfers n=accumulatedCount
pred.blockValid: **r=report
fn.authorBlock: t=timeslot v=authorIndex
derived.accStats: s=service S=stats N=reportCount X=transferCount G=gasTotal d=digest r=report t=transfer **t=transfers u=used **u=gasUsages n=accumulatedCount **e=state **b=outputs
state.delta.ddagger: s=service a=account
state.xi.next: **e=state **b=outputs **u=gasUsages **t=transfers n=accumulatedCount i=index
state.omega.next: m=phase **x=justAccumulated i=age k=elapsed
pred.preimagesValid: s=service **d=preimage
state.pi.V.dagger: v=validator a=assurance
state.pi.V.next: v=validator **w=stats a=isAuthor s=service **p=preimage I=author
state.pi.C.next: c=core D=daLoad p=popularity i=imports x=extrinsics z=extrinsicSize e=exports L=bundleSize u=gasUsed a=assurance **d=digest **r=report **s=spec
state.pi.S.next: s=service **p=provided n=reports u=gasUsed i=imports x=extrinsics z=extrinsicSize e=exports **a=accumulated **s=services **d=digest **r=report R=reported P=provided
fn.guaranteePayload: **r=report **p=package c=core **l=segmentRoots v=validator s=signature
derived.auditReports: c=core v=validator **B=block x=newlyAvailable
derived.auditSeed0: v=validator k=publicKey
derived.tranche0: **r=report **c=shuffled
derived.trancheIndex: t=elapsed
set.announcements: **x=announced v=validator **r=report **a=toAudit n=tranche k=publicKey
fn.announced: **r=report u=announcer n=tranche
fn.judgedBy: b=value **r=report u=judge J=judgedBy
fn.auditSeed: **r=report c=context v=validator n=tranche k=publicKey
pred.mustAudit: **r=report **m=noShows n=tranche x=draw
fn.tranche: **r=report n=tranche
fn.candidateBundle: **r=report v=validators k=pieces
fn.evaluate: **r=report **a=toAudit e=isValid **p=package c=core **l=segmentRoots v=validators b=isBundleOf n=tranche
derived.auditJudgments: e=isValid **r=report **a=toAudit v=validator J=judgedBy **j=judgments n=tranche k=keyPair
pred.reportAudited: **r=report n=tranche
pred.audited: **r=report
fn.beefyCommitment: v=validator b=latest k=keyPair
pred.acceptable: A=first B=second
fn.ticketedAncestors: A=ancestor
fn.shuffle: **s=seq **r=randoms l=length h=hash
fn.seqFromHash: l=length h=hash **x=block
fn.encode: a=first b=second **i=items x=value
fn.encodeNatural: l=extraOctets x=value
fn.encodeBits: b=bits
fn.encodeDict: d=dict **x=entry K=Key V=Value k=key
fn.encodeFixed: l=length a=first b=second **i=items x=value
fn.encodeBlock: **t=tickets **p=preimages **g=guarantees **a=assurances **d=disputes
fn.encodeTickets: **t=tickets i=ticket
fn.encodePreimages: **p=preimages s=service **d=preimage
fn.encodeGuarantees: **g=guarantees
fn.encodeAssurances: **a=assurances a=assurance
fn.encodeDisputes: **v=verdicts **c=culprits **f=faults **u=encodeVerdict v=verdict **j=encodeJudgments j=judgment
fn.encodeContext: **c=context
fn.encodeAvspec: **s=spec
fn.encodeDigest: **d=digest
fn.encodeReport: **r=report
fn.encodeGuarantee: **g=guarantee
fn.encodeCredentials: a=credentials v=validator s=signature
fn.encodePackage: **p=package
fn.encodeItem: **w=item h=hash n=length i=import
fn.encodeTransfer: t=transfer
fn.encodeOperand: o=operand
fn.encodeResult: o=result
fn.encodeImport: h=root r=packageHash i=index
fn.stateKey: s=service a=hashOctets h=entryKey C=stateKey x=input n=serviceOctets i=index
fn.serializeState: **h=encodeHistory z=sealerKind **g=encodeAssignment **c=encodeCommon s=service **y=encodeFree **z=freeGas **q=encodeServiceStats **w=encodeQueue **i=slotEntry **o=encodeOutputs **a=account **u=encodeAccount **k=storageKey **v=storageValue h=hash **p=preimage l=length **t=history **b=encodeRecent **r=report **d=dependencies x=entry
fn.trieBranch: l=left r=right
fn.trieLeaf: v=value **l=lengthBits **h=valueHash k=key
fn.trieRoot: d=entries v=value m=subRoot l=left r=right b=path p=entry k=key m_l=leftRoot m_r=rightRoot
fn.merklizeState: v=value k=key
fn.merkleNode: **v=items H=hashFn x=left y=right
fn.merkleTrace: **v=items H=hashFn P=half P_I=offset s=sameSide i=index I=offset
fn.merklizeWB: **v=items H=hashFn
fn.constancy: **v=items H=hashFn
fn.merklizeCD: **v=items H=hashFn
fn.merkleJustPath: **v=items H=hashFn m=pathLength x=pageDepth i=page
fn.merklePage: **v=items H=hashFn l=leaf x=pageDepth i=page
fn.ecOriginal: v=validators d=original
fn.split: **d=blob n=pieceSize k=pieceCount m=count
fn.join: **c=pieces n=pieceSize k=pieceCount m=count
fn.erasureCode: v=validators **d=data **p=piece **P=pieces k=pieceCount
fn.ecRecover: v=validators **c=chunks **r=recovered p=pieceIndex **x=chunk k=pieceCount
set.gf16: \mathbb{F}=Field \alpha=root x=x
const.cantorBasis: v=\R{const.cantorBasis} \alpha=root
fn.toField: v=basis m=word
fn.ecWords: v=validators **m=message p=polynomial ~\imath=point I=indices d=original ~**m=messageField
fn.ecWordsRecover: v=validators **c=codeWords **m=message x=word
fn.deblob: ^p=program **c=code **k=opcodeMask **j=jumpTable z=entrySize
pred.blobValid: **c=code **k=opcodeMask n=nextPc
pred.instValid: **c=code **k=opcodeMask
fn.skip: **k=opcodeMask i=index
derived.instructions: **c=code
derived.basicBlocks: **c=code **k=opcodeMask
fn.Psi: ^p=program **c=code **k=opcodeMask **j=jumpTable
fn.Psi1: **c=code **k=opcodeMask **j=jumpTable g=blockCost **x=badAccesses m=lowestBad **r=reads **w=writes y=blockEnds x=address
fn.signed: a=value n=octets
fn.unsigned: a=value n=octets
fn.toBits: **y=bits x=value n=octets
fn.toBitsRev: **y=bits x=value n=octets
fn.sjump: b=target
fn.branch: b=target C=condition n=nextPc
fn.djump: a=address V=isValid t=target **j=jumpTable
fn.smod: a=dividend b=divisor
fn.rtz: \mathbb{Q}=Rational x=value
fn.PsiHStar: ^p=program f=hostCall ^x=context E=finalReasons h=callId X=Context
fn.PsiH: ^p=program f=hostCall ^x=context X=Context
fn.programInit: ^j=serviceBlob **a=argument ^p=program **m=metadata **o=readOnly **w=readWrite z=heapPages s=stackSize p=page b=base h=heap w=readWrite a=argument o=readOnly b_o=readOnlyBase b_w=readWriteBase b_h=heapEnd b_s=stackEnd b_a=argumentBase
derived.initRam: \mu=\R{derived.initRam} ^j=serviceBlob **a=argument ^p=program **m=metadata **o=readOnly **w=readWrite z=heapPages s=stackSize p=page b=base h=heap w=readWrite a=argument o=readOnly b_o=readOnlyBase b_w=readWriteBase b_h=heapEnd b_s=stackEnd b_a=argumentBase
derived.initRegs: \varphi=\R{derived.initRegs} ^j=serviceBlob **a=argument ^p=program **m=metadata **o=readOnly **w=readWrite z=heapPages s=stackSize p=page b=base h=heap w=readWrite a=argument o=readOnly b_o=readOnlyBase b_w=readWriteBase b_h=heapEnd b_s=stackEnd b_a=argumentBase
fn.PsiM: ^j=serviceBlob **a=argument f=hostCall ^x=context R=finish ^p=program u=gasUsed o=output y=initialized X=Context
set.execUnits: a=first b=second \mathbb{E}=ExecUnits
fn.srcRegs: **c=code **k=opcodeMask
fn.dstRegs: **c=code **k=opcodeMask
fn.costCycles: **c=code **k=opcodeMask
fn.costDecode: **c=code **k=opcodeMask
fn.costUnits: **c=code **k=opcodeMask
fn.blockGas: **c=code **k=opcodeMask **x=simulation n=cycles
fn.gasSim: **c=code **k=opcodeMask **x=simulation D=canDecode S=canStart l=inFlight r=entry
fn.gasDecode: **c=code **k=opcodeMask **x=simulation
fn.gasMove: **c=code **k=opcodeMask **x=simulation **r=buffer w=written s=sources
fn.gasDec: **c=code **k=opcodeMask **x=simulation **r=buffer p=dependencies w=written
fn.readyToStart: **x=simulation s=ready **r=buffer
fn.gasStart: **x=simulation n=started
fn.gasCycle: **x=simulation F=finishing **r=buffer
fn.overlapCost: a=overlapping b=separate **c=code **k=opcodeMask
fn.overlapCostShift: a=same b=different **c=code **k=opcodeMask r_A=registerA r_D=registerD
fn.branchCost: **c=code \imath_t=target t=target
fn.memGas: L=rate \ell=octets
fn.hostCallRules: ^x=context g=callCost \Omega=hostFunction
fn.PsiI: **p=package c=core **r=trace u=gasUsed n=callId
fn.PsiR: c=core **p=package **r=authTrace ~**i=imports \varsigma=exportOffset w=item ^j=serviceCode **o=output u=gasUsed **e=exports t=lookupSlot **a=argument **m=machines **c=modules i=itemIndex ^x=context ~**x=extrinsics **x=extrinsicData s=service **d=accounts n=callId
implications.self: **x=context
fn.PsiA: **e=state t=slot s=service g=gasLimit **i=inputs **s=credited **w=modified ^c=serviceCode **r=outcome **b=account **a=argument **x=received r=transfer **x_0=initialContext ^x=context **y=checkpointed n=callId
fn.PsiA.I: **e=state **w=modified s=service h=seed i=nextId n=idRange t=slot
fn.PsiA.check: i=candidate j=next k=offset n=idRange
fn.PsiA.F: **x=context **y=checkpointed ^x=contexts
fn.PsiA.C: u=gasUsed **o=output **x=context **y=checkpointed z=chosen v=yielded
host.*: g=callCost **m=machines **e=exports t=slot **i=inputs ^x=context
const.*: \ell=octets r=mode
host.grow_heap: **o=readOnly s=stackSize a=firstPage b=lastPage c=usedPages p=page h=heapTop
host.fetch: **c=constants **v=value **r=authTrace ~**x=extrinsics **x=extrinsicData ~**i=imports p=package S=itemSummary w=item o=destination f=from z=wanted l=length i=itemIndex n=entropy
host.historical_lookup: **a=account **d=accounts s=service h=hashAddress o=destination z=wanted **v=value f=from l=length
host.export: p=address z=length **x=segment
host.compile: m=mode p=address l=length f=from i=target **a=account **d=accounts s=service **p=program **h=preimage **H=handles k=handle
host.machine: h=handle **u=blankRam i=entryPoint n=newId
host.peek: o=destination s=source z=length n=machine
host.poke: s=source o=destination z=length n=machine
host.pages: p=firstPage c=pageCount r=mode **u=ram n=machine
host.invoke: o=address g_R=gasGiven **w=innerRegisters c=innerExit **u=innerRam h=callId x=faultAddress n=machine i=innerPc
host.expunge: m=mode n=handle
host.lookup: **a=account h=hashAddress o=destination z=wanted **v=value f=from l=length
host.read: **a=account k_O=keyAddress k_Z=keyLength o=destination v_Z=wanted **v=value f=from l=length
host.write: d=service k_O=keyAddress k_Z=keyLength v_O=valueAddress v_Z=valueLength **k=key **v=value **d=accounts l=oldLength
host.info: **v=value **a=account o=destination f=from l=length
host.bless: m=manager a=assignersAddress v=delegator r=registrar o=freeAddress n=freeCount **p=privileges D=defaultTo **a=assigners c=core **z=alwaysAccumulate s=service g=freeGas p=permitted x=value y=current
host.assign: c=core o=address a=newAssigner **q=queue **a=assigners
host.designate: o=address z=validators **v=staging
host.new: s=payer o=address **p=privileges l=codeLength **a=newAccount **d=accounts p=permitted x=mode i=wantedId k=offset j=nextCandidate n=idRange
host.supervisor: d=service u=newSupervisor **d=accounts
host.upgrade: d=service o=address a=newMinAccumulateGas m=newMinTransferGas c=newCodeHash **d=accounts
host.transfer: l=gas o=memoAddress **t=deferred **d=accounts **w=touched p_s=sourcePermitted p_d=destPermitted c=outcome t=gasPassed x=mode
host.eject: d=service **d=accounts
host.query: **s=account o=address z=length h=hash **a=history x=since y=until w=again
host.solicit: d=service o=address z=length h=hash **d=accounts x=since y=until
host.forget: d=service o=address z=length h=hash **d=accounts **r=history x=since y=until w=again
host.yield: o=address h=output
host.provide: o=address z=length **d=accounts s=service **i=preimage **a=account
chapter.erasure-coding: v=validators
convention.hash-of-encoding: H=hashFn r=report x=value
convention.nat-range: a=from b=to c=length x=element
convention.mod: a=dividend b=divisor
convention.division: a=dividend b=divisor q=quotient r=rest
convention.abs: x=value
convention.except: **x=original v=value
convention.repeat: x=item **x=seq n=count
convention.running-program: **c=code **k=opcodeMask **j=jumpTable
convention.vrf-output: m=message k=publicKey x=context
`

const letter = (k: string): string => {
  const [, base, sub] = /^(.*?)(?:_([A-Za-z0-9]+))?$/.exec(k)!
  const full = base.startsWith('~') ? `\\bar ${letter(base.slice(1))}` : base.startsWith('**') ? `\\mathbf{${base.slice(2)}}` : base.startsWith('^') ? `\\mathfrak{${base.slice(1)}}` : base
  return sub ? `${full}_${sub}` : full
}

export const vars: Record<string, VarMap> = {}
for (const line of table.trim().split('\n')) {
  const at = line.indexOf(': ')
  const id = line.slice(0, at)
  if (vars[id]) throw new Error(`variables of ${id} are listed twice`)
  vars[id] = Object.fromEntries(line.slice(at + 2).split(' ').map((e) => { const q = e.indexOf('='); return [letter(e.slice(0, q)), e.slice(q + 1)] }))
}
