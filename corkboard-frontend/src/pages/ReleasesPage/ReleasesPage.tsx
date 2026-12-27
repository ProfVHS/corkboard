import "./ReleasesPage.scss";
import { useState } from "react";
import { Button } from "@/ui/Button/Button.tsx";
import type { ReleaseType } from "@/types/ReleaseType.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { Row } from "@/layout/Row/Row.tsx";
import { Page } from "@/layout/Page/Page.tsx";
import ReleaseList from "@/pages/ReleasesPage/ReleaseList/ReleaseList.tsx";
import Loading from "@/ui/Loading/Loading.tsx";
import ConfirmationModal from "@/ui/Modals/ConfirmationModal.tsx";
import CreateModal from "@/ui/Modals/CreateModal.tsx";
import { EditReleaseModal } from "./EditReleaseModal.tsx";
import { useCreateRelease, useDeleteRelease, useReleases, useUpdateRelease } from "@/query/useReleases.ts";
import classNames from "classnames";
import Tooltip from "@/ui/Tooltip/Tooltip.tsx";

export const ReleasesPage = () => {
    const [showCreateReleaseModal, setShowCreateReleaseModal] = useState<boolean>(false);
    const [showCompletedReleases, setShowCompletedReleases] = useState<boolean>(false);
    const [releaseToDelete, setReleaseToDelete] = useState<ReleaseType | null>(null);
    const [releaseToEdit, setReleaseToEdit] = useState<ReleaseType | null>(null);
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const { data: releases, isLoading } = useReleases(workspaceId);
    const { mutate: createRelease } = useCreateRelease(workspaceId);
    const { mutate: deleteRelease } = useDeleteRelease(workspaceId);
    const { mutate: updateRelease } = useUpdateRelease(workspaceId);

    const handleSave = (data: { name: string }) => {
        if (!workspaceId) return;

        createRelease({ name: data.name, workspace_id: workspaceId, status: "NOT_QUEUED" }, { onSuccess: () => setShowCreateReleaseModal(false) });
    };

    const handleDelete = () => {
        if (!releaseToDelete) return;

        deleteRelease(releaseToDelete.id, { onSuccess: () => setReleaseToDelete(null) });
    };

    const handleEdit = (releaseId: string, name: string) => {
        updateRelease({ releaseId: releaseId, payload: { name } }, { onSuccess: () => setReleaseToEdit(null) });
    };

    if (isLoading) return <Loading overlay={true} />;

    return (
        <Page title="Releases" className="releases">
            <div className="list">
                <Row className="header">
                    <span>Releases</span>
                    <div className="actions">
                        <Tooltip text="Completed">
                            <Button
                                variant="icon"
                                color="outlined"
                                size="large"
                                icon="success"
                                className={classNames("button-icon", { active: showCompletedReleases })}
                                onClick={() => setShowCompletedReleases(!showCompletedReleases)}
                            ></Button>
                        </Tooltip>
                        <Button variant="square" color="outlined" size="large" onClick={() => setShowCreateReleaseModal(true)}>
                            Create a new Release
                        </Button>
                    </div>
                </Row>
                <ReleaseList
                    columnId={showCompletedReleases ? "COMPLETED" : "NOT_QUEUED"}
                    releases={releases!.filter((r) => r.status === (showCompletedReleases ? "COMPLETED" : "NOT_QUEUED"))}
                    onEdit={setReleaseToEdit}
                    onDelete={setReleaseToDelete}
                    readOnly={showCompletedReleases}
                />
            </div>

            <div className="list">
                <div className="header">Queue</div>
                <ReleaseList
                    columnId="QUEUED"
                    releases={releases!.filter((r) => r.status === "QUEUED")}
                    onEdit={setReleaseToEdit}
                    onDelete={setReleaseToDelete}
                />
            </div>
            {showCreateReleaseModal && (
                <CreateModal
                    title="Create new release"
                    defaultValue={`Release ${releases && releases.length > 0 ? releases.length + 1 : 1}`}
                    onSave={handleSave}
                    onClose={() => setShowCreateReleaseModal(false)}
                />
            )}
            {releaseToDelete && (
                <ConfirmationModal
                    title="Delete Release:"
                    subtitle={releaseToDelete.name}
                    message={
                        <>
                            Are you sure that you want to delete this release?
                            <br />
                            (All tasks assigned to this release will be moved to the backlog)
                        </>
                    }
                    onDelete={handleDelete}
                    onClose={() => setReleaseToDelete(null)}
                />
            )}

            {releaseToEdit && (
                <EditReleaseModal
                    onClose={() => setReleaseToEdit(null)}
                    releaseName={releaseToEdit.name}
                    onSave={(name: string) => handleEdit(releaseToEdit.id, name)}
                />
            )}
        </Page>
    );
};
