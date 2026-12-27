import "./CurrentReleasePage.scss";
import { Button } from "@/ui/Button/Button.tsx";
import { useState } from "react";
import { ReleaseBoard } from "@/features/ReleaseBoard/ReleaseBoard.tsx";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { Page } from "@/layout/Page/Page.tsx";
import Loading from "@/ui/Loading/Loading.tsx";
import CreateModal from "@/ui/Modals/CreateModal.tsx";
import CompleteReleaseModal, { type NotAcceptedTasksAction } from "@/pages/CurrentReleasePage/CompleteReleaseModal.tsx";
import { useCreateRelease, useCurrentRelease, useReleases } from "@/query/useReleases.ts";
import { useCompleteRelease } from "@/query/useWorkspaces.ts";

export const CurrentReleasePage = () => {
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const { data: currentRelease, isLoading } = useCurrentRelease(workspaceId!);
    const { data: releases } = useReleases(workspaceId);
    const { mutate: createRelease } = useCreateRelease(workspaceId);
    const { mutate: completeRelease } = useCompleteRelease();

    const [showCreateReleaseModal, setShowCreateReleaseModal] = useState(false);
    const [showCompleteReleaseModal, setShowCompleteReleaseModal] = useState(false);

    const handleCreateRelease = (data: { name: string }) => {
        if (!workspaceId) return;

        createRelease(
            { name: data.name, workspace_id: workspaceId, status: "QUEUED" },
            {
                onSuccess: () => {
                    setShowCreateReleaseModal(false);
                },
            },
        );
    };

    const handleCompleteRelease = async (tasksAction: NotAcceptedTasksAction) => {
        if (!workspaceId || !tasksAction) return;

        completeRelease({ workspaceId, tasksAction }, { onSuccess: () => setShowCompleteReleaseModal(false) });
    };

    const renderOptionsButtons = () => {
        return (
            <>
                {currentRelease && (
                    <Button color="primary" size="small" onClick={() => setShowCompleteReleaseModal(true)}>
                        Complete Release
                    </Button>
                )}
            </>
        );
    };

    if (isLoading) return <Loading overlay={true} />;

    return (
        <Page title="Current Release" subTitle={currentRelease?.name} className="current-release" buttons={renderOptionsButtons()}>
            {currentRelease && <ReleaseBoard releaseId={currentRelease.id} />}
            {!currentRelease && (
                <div className="no-active">
                    <span>There is no active release</span>
                    <Button onClick={() => setShowCreateReleaseModal(true)}>Create Release</Button>
                </div>
            )}

            {showCreateReleaseModal && (
                <CreateModal
                    title="Create new release"
                    defaultValue={`Release ${releases && releases.length > 0 ? releases.length + 1 : 1}`}
                    onSave={handleCreateRelease}
                    onClose={() => setShowCreateReleaseModal(false)}
                />
            )}
            {showCompleteReleaseModal && <CompleteReleaseModal onClose={() => setShowCompleteReleaseModal(false)} onSave={handleCompleteRelease} />}
        </Page>
    );
};
