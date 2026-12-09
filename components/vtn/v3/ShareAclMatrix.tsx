"use client"

import type { AclGate, LinkMode, LinkStatus, ShareAclMatrix as ShareAclState, ViewerRole } from "@/hooks/vtn-v3/use-share-acl-matrix"

export function ShareAclMatrix({ model }: { model: ShareAclState }) {
  const { verdict } = model
  const halted = verdict.gates.find((gate) => gate.status === "fail")

  return (
    <div className="mt-20">
      <p className="font-mono text-[10px] tracking-[0.18em] text-white/40">MODULE_B · ACL</p>
      <h3 className="mt-2 max-w-3xl text-2xl font-medium tracking-tight">Link resolution, decided before the note renders</h3>

      <div className="mt-8 flex flex-col gap-6 border-y border-white/[0.08] py-5">
        <PillRow
          label="Link Mode"
          value={model.linkMode}
          options={[
            ["public", "Public Link"],
            ["private", "Private Email-Gated"],
          ]}
          onChange={model.setLinkMode}
        />
        <PillRow
          label="Link Status"
          value={model.linkStatus}
          options={[
            ["active", "Active"],
            ["revoked", "Revoked"],
          ]}
          onChange={model.setLinkStatus}
        />
        <PillRow
          label="Incoming Viewer"
          value={model.viewer}
          options={[
            ["invited", "Invited Verified Email"],
            ["uninvited", "Uninvited Signed-In User"],
            ["guest", "Unauthenticated Guest"],
          ]}
          onChange={model.setViewer}
        />
      </div>

      <div className="mt-10 grid items-start gap-12 lg:grid-cols-12">
        <ol className="min-w-0 lg:col-span-7" aria-label="Verification gates">
          {verdict.gates.map((gate, index) => (
            <li key={gate.index}>
              <GateNode gate={gate} />
              {index < verdict.gates.length - 1 && <Edge from={gate.status} to={verdict.gates[index + 1]?.status ?? "idle"} />}
            </li>
          ))}
        </ol>

        <div className="min-w-0 lg:col-span-5">
          <p className="font-mono text-[10px] tracking-[0.16em] text-white/35">CLIENT_RESPONSE</p>
          <p
            className="mt-3 font-mono text-sm"
            style={{ color: verdict.httpStatus === 200 ? "#10B981" : "#FF2D55" }}
          >
            {verdict.httpLabel}
          </p>
          <p className="mt-4 break-words font-mono text-[13px] leading-relaxed text-white">{verdict.reason}</p>
          <p className="mt-6 border-t border-white/[0.08] pt-4 text-sm text-white/70">{verdict.clientView}</p>
          {halted && (
            <p className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#FF2D55]">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2D55] opacity-70" />
                <span className="relative h-2 w-2 rounded-full bg-[#FF2D55]" />
              </span>
              HALT {halted.index}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function GateNode({ gate }: { gate: AclGate }) {
  const color = gate.status === "pass" ? "#10B981" : gate.status === "fail" ? "#FF2D55" : "rgba(255,255,255,0.28)"
  return (
    <div className="flex items-start gap-4">
      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color, boxShadow: gate.status === "idle" ? "none" : `0 0 12px ${color}` }} />
      <div className="min-w-0">
        <p className="font-mono text-[11px]" style={{ color }}>{gate.index}</p>
        <p className="text-sm text-white">{gate.title}</p>
        <p className="mt-1 text-sm text-white/50">{gate.note}</p>
      </div>
    </div>
  )
}

function Edge({ from, to }: { from: AclGate["status"]; to: AclGate["status"] }) {
  const color = to === "fail" ? "#FF2D55" : from === "pass" && to === "pass" ? "#10B981" : "rgba(255,255,255,0.12)"
  return <div className="ml-[5px] h-6 w-px" style={{ background: color }} aria-hidden />
}

function PillRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[10px] tracking-[0.16em] text-white/35">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map(([id, name]) => {
          const on = value === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(id)}
              className={`min-h-11 rounded-full border px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55] ${
                on ? "border-[#10B981] text-white" : "border-white/[0.08] text-white/50"
              }`}
            >
              {name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export type { LinkMode, LinkStatus, ViewerRole }
