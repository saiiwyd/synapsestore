import { useGetAgent, getGetAgentQueryKey } from "@workspace/api-client-react";
import { useAuthGate } from "@/state/AuthGate";
import { HireModal } from "./HireModal";

/** Single global host that opens the HireModal for whatever agent is in the AuthGate */
export function HireDialogHost() {
  const { hireAgentId, hirePrefill, closeHire } = useAuthGate();
  const { data: agent } = useGetAgent(hireAgentId ?? "", {
    query: { queryKey: getGetAgentQueryKey(hireAgentId ?? ""), enabled: !!hireAgentId },
  });

  if (!hireAgentId || !agent) return null;
  return (
    <HireModal
      agent={agent}
      isOpen={true}
      onClose={closeHire}
      initialTask={hirePrefill?.task}
      initialContext={hirePrefill?.context}
    />
  );
}
