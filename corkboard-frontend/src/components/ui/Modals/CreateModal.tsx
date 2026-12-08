import "./CreateModal.scss";
import Modal from "@/ui/Modal/Modal.tsx";
import { Button } from "@/ui/Button/Button.tsx";
import { LabeledInput } from "@/ui/LabeledInput/LabeledInput.tsx";
import { type SubmitHandler, useForm } from "react-hook-form";

type CreateModalProps = {
    title: string;
    inputLabel?: string;
    buttonLabel?: string;
    requiredMessage?: string;
    defaultValue?: string;
    onSave: (data: Inputs) => void;
    onClose: () => void;
};

type Inputs = {
    name: string;
};

const CreateModal = ({
    title,
    inputLabel = "Name",
    buttonLabel = "Create",
    requiredMessage = "This field cannot be empty!",
    defaultValue = "",
    onClose,
    onSave,
}: CreateModalProps) => {
    const { register, handleSubmit } = useForm<Inputs>({
        defaultValues: { name: defaultValue },
    });

    const onSubmit: SubmitHandler<Inputs> = (data) => {
        onSave(data);
    };

    return (
        <Modal className="create-modal" onClose={onClose}>
            <Modal.Header title={title} />
            <Modal.Body>
                <LabeledInput
                    style={{ width: "100%" }}
                    label={inputLabel}
                    register={register("name", {
                        required: requiredMessage,
                    })}
                />
            </Modal.Body>
            <Modal.Footer>
                <Button color="primary" onClick={handleSubmit(onSubmit)}>
                    {buttonLabel}
                </Button>
                <Button color="secondary" onClick={onClose}>
                    Cancel
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default CreateModal;
