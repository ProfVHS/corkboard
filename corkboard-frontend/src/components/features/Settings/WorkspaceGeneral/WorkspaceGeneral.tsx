import "./WorkspaceGeneral.scss";
import { Input } from "@/ui/Input/Input.tsx";
import { useParams } from "react-router-dom";
import { Button } from "@/ui/Button/Button.tsx";
import * as yup from "yup";
import { useForm, useWatch, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuth } from "@/context/auth/useAuth.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import Loading from "@/ui/Loading/Loading.tsx";
import Switch from "@/ui/Switch/Switch.tsx";
import { api } from "@/api";
import { useToast } from "@/hooks/useToast.ts";
import SettingsSection from "@/features/Settings/SettingsSection.tsx";
import { useEffect, useState } from "react";
import ConfirmationModal from "@/ui/Modals/ConfirmationModal.tsx";
import { Icon } from "@/ui/Icons/Icon.tsx";
import Tooltip from "@/ui/Tooltip/Tooltip.tsx";
import { WorkspaceAvatar } from "@/ui/WorkspaceAvatar/WorkspaceAvatar.tsx";
import { AvatarUpload } from "@/features/AvatarUpload/AvatarUpload.tsx";
import type { WorkspaceType } from "@/types/WorkspaceType.ts";
import { useWorkspaceDelete, useWorkspaceUpdate } from "@/query/useWorkspaces.ts";

const schema = yup
    .object({
        id: yup.string().required(),
        name: yup.string().required("You have to enter a workspace name!"),
        code_prefix_enabled: yup.boolean().nullable().default(true),
        code_prefix: yup
            .string()
            .nullable()
            .max(3, "Max 3 characters")
            .when("code_prefix_enabled", {
                is: true,
                then: (schema) => schema.required("Code prefix is required!"),
                otherwise: (schema) => schema.optional(),
            }),
        auto_assign: yup.boolean().nullable().default(false),
        owner: yup.object().optional(),
        color: yup.string().optional(),
    })
    .required();

type FormData = yup.InferType<typeof schema>;

const WorkspaceGeneral = () => {
    const { workspaceId } = useParams();
    const { user } = useAuth();
    const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
    const deleteWorkspaceStore = useWorkspaceStore((state) => state.deleteWorkspace);
    const [showDeleteModal, setSHowDeleteModal] = useState<boolean>(false);
    const workspace = useWorkspaceStore((state) => state.workspace);
    const [logo, setLogo] = useState<{ blob: Blob; url: string } | null>(null);
    const [removeLogo, setRemoveLogo] = useState<boolean>(false);
    const { mutate: deleteWorkspace } = useWorkspaceDelete();
    const { mutate: updateWorkspace } = useWorkspaceUpdate();

    const {
        register,
        handleSubmit,
        formState: { isDirty, isLoading },
        getValues,
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: async () => {
            const response = await api.get(`/workspaces/${workspaceId}`);
            return await response.data;
        },
    });
    const codePrefixEnabled = useWatch({ control, name: "code_prefix_enabled" });
    const color = useWatch({ control, name: "color" });
    const workspaceOwner = getValues("owner")?.id === user?.id;
    const toast = useToast();

    useEffect(() => {
        const url = logo?.url;
        return () => {
            if (url) URL.revokeObjectURL(url);
        };
    }, [logo]);

    const hasChanges = isDirty || !!logo || removeLogo;

    const previewWorkspace = workspace && {
        ...workspace,
        color: color ?? workspace.color,
        logo_url: removeLogo ? null : (logo?.url ?? workspace.logo_url),
    };

    const handleDeleteWorkspace = async () => {
        const id = getValues("id");

        deleteWorkspace(id, {
            onSuccess: (response) => {
                deleteWorkspaceStore(id);
                toast.success(response.message);
                setSHowDeleteModal(false);
            },
        });
    };

    const handleLogoSelect = (blob: Blob) => {
        setLogo({ blob, url: URL.createObjectURL(blob) });
        setRemoveLogo(false);
    };

    const handleLogoClear = () => {
        setLogo(null);
        setRemoveLogo(true);
    };

    const handleColorChange = (value: string) => {
        setValue("color", value, { shouldDirty: true });
    };

    const onSubmit = ({ id, name, code_prefix_enabled, code_prefix, auto_assign, color }: FormData) => {
        const handleSuccess = (response: WorkspaceType) => {
            reset(response);
            setWorkspace(response);
            setLogo(null);
            setRemoveLogo(false);
            toast.success("Successfully updated workspace");
        };

        if (logo) {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("logo", logo.blob, "logo.jpg");
            if (color) formData.append("color", color);
            if (code_prefix_enabled != null) formData.append("code_prefix_enabled", String(code_prefix_enabled));
            if (code_prefix) formData.append("code_prefix", code_prefix);
            if (auto_assign != null) formData.append("auto_assign", String(auto_assign));

            api.put(`workspaces/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } })
                .then((response) => handleSuccess(response.data))
                .catch(() => toast.error("Failed to update workspace"));
            return;
        }

        updateWorkspace(
            {
                workspaceId: id,
                payload: {
                    name,
                    color,
                    remove_logo: removeLogo || undefined,
                    code_prefix_enabled: code_prefix_enabled ?? undefined,
                    code_prefix: code_prefix ?? undefined,
                    auto_assign: auto_assign ?? undefined,
                },
            },
            { onSuccess: () => handleSuccess },
        );
    };

    if (isLoading && !workspace) return <Loading overlay={true} />;

    return (
        <div className="workspace-general">
            <div className="title">
                Workspace settings
                <div className="buttons">
                    <Button color="primary" disabled={!hasChanges} onClick={handleSubmit(onSubmit)}>
                        Save
                    </Button>
                </div>
            </div>

            <SettingsSection>
                <SettingsSection.Info title="General" description="Basic information about your workspace" />
                <SettingsSection.Content>
                    {previewWorkspace && (
                        <AvatarUpload
                            preview={<WorkspaceAvatar workspace={previewWorkspace} />}
                            hasImage={!!previewWorkspace.logo_url}
                            color={previewWorkspace.color}
                            onSave={handleLogoSelect}
                            onClear={handleLogoClear}
                            onColorChange={handleColorChange}
                        />
                    )}
                    <Input register={register("name")} placeholder="Workspace name" />
                </SettingsSection.Content>
            </SettingsSection>

            <SettingsSection>
                <SettingsSection.Info
                    title="Workflow"
                    description={
                        <>
                            Enable code prefix
                            <Tooltip text="Add a short ID to every task">
                                <div>
                                    <Icon icon="info" />
                                </div>
                            </Tooltip>
                        </>
                    }
                />
                <SettingsSection.Content>
                    <Controller
                        control={control}
                        name="code_prefix_enabled"
                        render={({ field }) => <Switch checked={!!field.value} onChange={(checked) => field.onChange(checked)} />}
                    />
                </SettingsSection.Content>

                {codePrefixEnabled && (
                    <>
                        <SettingsSection.Info description="Tasks code prefix" />
                        <SettingsSection.Content>
                            <Input
                                className="code-prefix"
                                register={register("code_prefix", {
                                    setValueAs: (value) => value?.toUpperCase() || "",
                                })}
                                maxLength={3}
                            />
                        </SettingsSection.Content>
                    </>
                )}

                <SettingsSection.Info
                    description={
                        <>
                            Auto assign
                            <Tooltip
                                text={
                                    <>
                                        When you move a task to <span style={{ color: "#0084FF" }}>In progress</span>, it's automatically assigned to you
                                    </>
                                }
                            >
                                <div>
                                    <Icon icon="info" />
                                </div>
                            </Tooltip>
                        </>
                    }
                />
                <SettingsSection.Content>
                    <Controller
                        control={control}
                        name="auto_assign"
                        render={({ field }) => <Switch checked={!!field.value} onChange={(checked) => field.onChange(checked)} />}
                    />
                </SettingsSection.Content>
            </SettingsSection>

            {workspaceOwner && (
                <SettingsSection>
                    <SettingsSection.Info title="Danger zone" description="Proceed with caution" />
                    <SettingsSection.Content>
                        <Button color="red" onClick={() => setSHowDeleteModal(true)}>
                            Delete workspace
                        </Button>
                        {showDeleteModal && (
                            <ConfirmationModal
                                title="Delete workspace?"
                                message={<span>Are you sure you want to delete this workspace?</span>}
                                onDelete={handleDeleteWorkspace}
                                onClose={() => setSHowDeleteModal(false)}
                            />
                        )}
                    </SettingsSection.Content>
                </SettingsSection>
            )}
        </div>
    );
};

export default WorkspaceGeneral;
