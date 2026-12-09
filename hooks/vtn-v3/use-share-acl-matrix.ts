"use client"

import { useMemo, useState } from "react"

export type LinkMode = "public" | "private"
export type LinkStatus = "active" | "revoked"
export type ViewerRole = "invited" | "uninvited" | "guest"
export type GateStatus = "pass" | "fail" | "idle"
export type ClientView = "Full Note Rendered" | "Access Restricted Gate" | "Auth Redirect"

export type AclGate = {
  index: string
  title: string
  status: GateStatus
  note: string
}

export type AclVerdict = {
  gates: AclGate[]
  httpStatus: 200 | 403 | 410
  httpLabel: "HTTP 200 OK" | "HTTP 403 FORBIDDEN" | "HTTP 410 GONE"
  reason: string
  clientView: ClientView
}

const INVITED_EMAIL = "recipient@domain.com"

export function evaluateShareAcl(linkMode: LinkMode, linkStatus: LinkStatus, viewer: ViewerRole): AclVerdict {
  const lookup: AclGate = {
    index: "01",
    title: "Slug & Note Lookup",
    status: "pass",
    note: "Slug resolves to a live note id.",
  }

  if (linkStatus === "revoked") {
    return {
      gates: [
        lookup,
        { index: "02", title: "Link Active Check", status: "fail", note: "Owner revoked the current link." },
        { index: "03", title: "Visibility Policy Branch", status: "idle", note: "Not evaluated." },
        { index: "04", title: "Recipient Identity & ACL Check", status: "idle", note: "Not evaluated." },
      ],
      httpStatus: 410,
      httpLabel: "HTTP 410 GONE",
      reason: "ERR_LINK_REVOKED",
      clientView: "Access Restricted Gate",
    }
  }

  const active: AclGate = {
    index: "02",
    title: "Link Active Check",
    status: "pass",
    note: "Link is active and unexpired.",
  }

  if (linkMode === "public") {
    return {
      gates: [
        lookup,
        active,
        { index: "03", title: "Visibility Policy Branch", status: "pass", note: "Policy is anyone with the link." },
        { index: "04", title: "Recipient Identity & ACL Check", status: "pass", note: "Identity is not required for a public link." },
      ],
      httpStatus: 200,
      httpLabel: "HTTP 200 OK",
      reason: "PUBLIC_LINK",
      clientView: "Full Note Rendered",
    }
  }

  const policy: AclGate = {
    index: "03",
    title: "Visibility Policy Branch",
    status: "pass",
    note: "Policy is invited emails only.",
  }

  if (viewer === "invited") {
    return {
      gates: [
        lookup,
        active,
        policy,
        { index: "04", title: "Recipient Identity & ACL Check", status: "pass", note: `${INVITED_EMAIL} is on the allowlist.` },
      ],
      httpStatus: 200,
      httpLabel: "HTTP 200 OK",
      reason: `ACL_MATCH: ${INVITED_EMAIL} in allowlist`,
      clientView: "Full Note Rendered",
    }
  }

  if (viewer === "guest") {
    return {
      gates: [
        lookup,
        active,
        policy,
        { index: "04", title: "Recipient Identity & ACL Check", status: "fail", note: "No session. The client must sign in." },
      ],
      httpStatus: 403,
      httpLabel: "HTTP 403 FORBIDDEN",
      reason: "ERR_AUTH_REQUIRED",
      clientView: "Auth Redirect",
    }
  }

  return {
    gates: [
      lookup,
      active,
      policy,
      { index: "04", title: "Recipient Identity & ACL Check", status: "fail", note: "Signed-in email is not on the allowlist." },
    ],
    httpStatus: 403,
    httpLabel: "HTTP 403 FORBIDDEN",
    reason: "ERR_EMAIL_NOT_AUTHORIZED",
    clientView: "Access Restricted Gate",
  }
}

export function useShareAclMatrix() {
  const [linkMode, setLinkMode] = useState<LinkMode>("private")
  const [linkStatus, setLinkStatus] = useState<LinkStatus>("active")
  const [viewer, setViewer] = useState<ViewerRole>("invited")
  const verdict = useMemo(() => evaluateShareAcl(linkMode, linkStatus, viewer), [linkMode, linkStatus, viewer])

  return { linkMode, setLinkMode, linkStatus, setLinkStatus, viewer, setViewer, verdict }
}

export type ShareAclMatrix = ReturnType<typeof useShareAclMatrix>
