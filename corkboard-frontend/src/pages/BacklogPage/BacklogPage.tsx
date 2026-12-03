import "./BacklogPage.scss";
import { Page } from "@/layout/Page/Page.tsx";
import { BacklogColumn } from "@/pages/BacklogPage/BacklogColumn/BacklogColumn.tsx";
import { useEffect, useMemo, useState } from "react";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import { BoardColumn } from "@/features/BoardColumn/BoardColumn.tsx";
import Loading from "@/ui/Loading/Loading.tsx";
import { useCurrentRelease, useReleases } from "@/query/useReleases.ts";
import { useBacklogTasks, useBoardColumns } from "@/query/useTasks.ts";
import { useParams } from "react-router-dom";

const BacklogPage = () => {
    const { releaseId } = useParams<{ releaseId?: string }>();

    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const { data: currentRelease, isLoading: isLoadingCurrent } = useCurrentRelease(workspaceId);
    const { data: releases = [], isLoading: isLoadingReleases } = useReleases(workspaceId);

    const release = useMemo(() => {
        const fromParams = releaseId ? releases.find((r) => String(r.id) === String(releaseId)) : undefined;
        return fromParams ?? currentRelease;
    }, [releaseId, releases, currentRelease]);

    const { data: columns = [], isLoading: isLoadingTasks } = useBoardColumns(release?.id, { refetchOnMount: "always", staleTime: 0 });
    const { data: backlogTasks = [], isLoading: isLoadingBacklog } = useBacklogTasks(workspaceId, { refetchOnMount: "always", staleTime: 0 });
    const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
    const setActiveReleaseId = useWorkspaceStore((state) => state.setActiveReleaseId);

    useEffect(() => {
        setActiveReleaseId(release?.id ?? null);
        return () => setActiveReleaseId(null);
    }, [release?.id, setActiveReleaseId]);

    if (isLoadingCurrent || isLoadingReleases || isLoadingTasks || isLoadingBacklog) {
        return <Loading overlay={true} />;
    }

    return (
        <Page title="Backlog" subTitle={release?.name} className="backlog-page">
            <BacklogColumn title="Backlog" icon="rows">
                <BoardColumn
                    columnId="backlog"
                    releaseId={null}
                    tasks={backlogTasks}
                    isCreateTaskOpen={isCreateTaskOpen}
                    setIsCreateTaskOpen={setIsCreateTaskOpen}
                />
            </BacklogColumn>

            <BacklogColumn title="Tasks" icon="box">
                {release ? (
                    columns.map((col) => (
                        <BoardColumn
                            key={col.id}
                            columnId={col.id}
                            tasks={col.tasks}
                            releaseId={release.id}
                            isCreateTaskOpen={isCreateTaskOpen}
                            setIsCreateTaskOpen={setIsCreateTaskOpen}
                        />
                    ))
                ) : (
                    <div className="releases-empty-message">You don't have any active releases yet.</div>
                )}
            </BacklogColumn>
        </Page>
    );
};

export default BacklogPage;
