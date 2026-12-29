import "./CreateTagModal.scss";
import Modal from "@/ui/Modal/Modal.tsx";
import { Button } from "@/ui/Button/Button.tsx";
import { LabeledInput } from "@/ui/LabeledInput/LabeledInput.tsx";
import { type SubmitHandler, useForm } from "react-hook-form";
import { useWorkspaceStore } from "@/store/workspaceStore.ts";
import type { TagType } from "@/types/TagType.ts";
import { useCreateTag, useUpdateTag } from "@/query/useTags.ts";

interface CreateTagModalProps {
    tag?: TagType;
    onSave: () => void;
    onClose: () => void;
}

type Inputs = {
    name: string;
    color: string;
};

const CreateTagModal = ({ tag, onSave, onClose }: CreateTagModalProps) => {
    const { register, handleSubmit } = useForm<Inputs>();
    const workspaceId = useWorkspaceStore((state) => state.workspace?.id);
    const { mutate: createTag } = useCreateTag(workspaceId);
    const { mutate: updateTag } = useUpdateTag(workspaceId);

    const onSubmit: SubmitHandler<Inputs> = (data) => {
        if (tag?.id) {
            updateTag({ tagId: tag.id, payload: { name: data.name, color: data.color } }, { onSuccess: () => onSave() });
        } else {
            createTag({ name: data.name, color: data.color }, { onSuccess: () => onSave() });
        }
    };

    return (
        <Modal className="tag-modal" onClose={onClose}>
            <Modal.Header title="Create new tag" />
            <Modal.Body>
                <LabeledInput
                    style={{ width: "100%" }}
                    label="Name"
                    defaultValue={tag?.name || ""}
                    register={register("name", {
                        required: "You have to enter a tag name!",
                    })}
                />
                <input
                    type="color"
                    className="customColorInput"
                    defaultValue={tag?.color || "#ffffff"}
                    {...register("color", {
                        required: "You have to select a color!",
                    })}
                />
            </Modal.Body>
            <Modal.Footer>
                <Button color="primary" onClick={handleSubmit(onSubmit)}>
                    {tag?.id ? "Save" : "Create"}
                </Button>
                <Button color="secondary" onClick={onClose}>
                    Cancel
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default CreateTagModal;
