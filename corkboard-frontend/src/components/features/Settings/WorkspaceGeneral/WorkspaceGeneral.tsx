import "./WorkspaceGeneral.scss";
import { Input } from "@/ui/Input/Input.tsx";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/ui/Button/Button.tsx";
import * as yup from "yup";
import { useForm, useWatch, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuth } from "@/context/auth/useAuth.ts";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import Loading from "@/ui/Loading/Loading.tsx";
import Switch from "@/ui/Switch/Switch.tsx";
import workspacesApi from "@/api/workspaces.ts";
import { api } from "@/api";
import { useToast } from "@/hooks/useToast.ts";
import SettingsSection from "@/features/Settings/SettingsSection.tsx";
import { useRef, useState } from "react";
import ConfirmationModal from "@/ui/Modals/ConfirmationModal.tsx";
import { Icon } from "@/ui/Icons/Icon.tsx";
import Tooltip from "@/ui/Tooltip/Tooltip.tsx";
import { CropImageModal } from "@/features/CropModal/CropModal.tsx";
import { WorkspaceAvatar } from "@/ui/WorkspaceAvatar/WorkspaceAvatar.tsx";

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
    })
    .required();

type FormData = yup.InferType<typeof schema>;

const WorkspaceGeneral = () => {
    const { workspaceId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
    const [showDeleteModal, setSHowDeleteModal] = useState<boolean>(false);
    const workspace = useWorkspaceStore((state) => state.workspace);

    const [logo, setLogo] = useState<string | null>(null);

    const imageInput = useRef<HTMLInputElement>(null);

    const {
        register,
        handleSubmit,
        formState: { isDirty, isLoading },
        getValues,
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
    const workspaceOwner = getValues("owner")?.id === user?.id;
    const toast = useToast();

    const handleDeleteWorkspace = async () => {
        workspacesApi.delete(getValues("id"), (response) => {
            navigate("/workspaces");
            toast.success(response.message);
        });
    };

    const onSubmit = ({ id, name, code_prefix_enabled, code_prefix, auto_assign }: FormData) => {
        workspacesApi.update(
            id,
            { name, code_prefix_enabled: code_prefix_enabled ?? undefined, code_prefix: code_prefix ?? undefined, auto_assign: auto_assign ?? undefined },
            (response) => {
                reset(response);
                setWorkspace(response);
                toast.success("Successfully updated workspace");
            },
        );
    };

    const handleImageSave = (value: Blob) => {
        if (!user) return Promise.reject();

        const formData = new FormData();

        formData.append("logo", value, "logo.jpg");

        return api
            .put(`workspaces/${workspaceId}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then((response) => {
                setWorkspace(response.data);
            })
            .catch((error) => {
                toast.error("Failed to upload logo");
                throw error;
            });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !file.type.startsWith("image/")) return;

        const reader = new FileReader();
        reader.onload = () => setLogo(reader.result as string);
        reader.readAsDataURL(file);

        e.target.value = "";
    };

    const handleImageClick = () => {
        if (!imageInput.current) return;

        imageInput.current.click();
    };

    if (isLoading && !workspace) return <Loading overlay={true} />;

    return (
        <div className="workspace-general">
            {logo && <CropImageModal imagePath={logo} onConfirm={handleImageSave} onClose={() => setLogo(null)} />}
            <div className="title">
                Workspace settings
                <div className="buttons">
                    <Button color="primary" disabled={!isDirty} onClick={handleSubmit(onSubmit)}>
                        Save
                    </Button>
                </div>
            </div>

            <SettingsSection>
                <SettingsSection.Info title="General" description="Basic information about your workspace" />
                <SettingsSection.Content
                    children={
                        <>
                            <span className="workspace-general__label">Avatar</span>
                            <div className="photo-upload">
                                {workspace && <WorkspaceAvatar workspace={workspace} />}
                                <Button color="secondary" size="small" onClick={handleImageClick}>
                                    Upload photo
                                </Button>
                                <input type="file" accept="image/*" ref={imageInput} onChange={(e) => handleFileChange(e)} style={{ display: "none" }} />
                            </div>
                            <Input register={register("name")} placeholder="Workspace name" />
                        </>
                    }
                />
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
                <SettingsSection.Content
                    children={
                        <Controller
                            control={control}
                            name="code_prefix_enabled"
                            render={({ field }) => <Switch checked={!!field.value} onChange={(checked) => field.onChange(checked)} />}
                        />
                    }
                />

                {codePrefixEnabled && (
                    <>
                        <SettingsSection.Info description="Tasks code prefix" />
                        <SettingsSection.Content
                            children={
                                <Input
                                    className="code-prefix"
                                    register={register("code_prefix", {
                                        setValueAs: (value) => value?.toUpperCase() || "",
                                    })}
                                    maxLength={3}
                                />
                            }
                        />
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
                <SettingsSection.Content
                    children={
                        <Controller
                            control={control}
                            name="auto_assign"
                            render={({ field }) => <Switch checked={!!field.value} onChange={(checked) => field.onChange(checked)} />}
                        />
                    }
                />
            </SettingsSection>

            {workspaceOwner && (
                <SettingsSection>
                    <SettingsSection.Info title="Danger zone" description="Proceed with caution" />
                    <SettingsSection.Content
                        children={
                            <>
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
                            </>
                        }
                    />
                </SettingsSection>
            )}
        </div>
    );
};

export default WorkspaceGeneral;
