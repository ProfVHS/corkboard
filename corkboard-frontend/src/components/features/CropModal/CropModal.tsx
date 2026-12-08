import Modal from "../../ui/Modal/Modal.tsx";
import React, { useCallback, useRef, useState } from "react";
import { Button } from "../../ui/Button/Button.tsx";
import "./CropModal.scss"

const STAGE_WIDTH = 440;
const STAGE_HEIGHT = 300;
const CROP_SIZE = 220;
const OUTPUT_SIZE = 512;

type NaturalSize = {
    w: number;
    h: number;
}

type Offset = {
    x: number;
    y: number;
}

type DragState = {
    startX: number;
    startY: number;
    startOffset: Offset;
}

type CropModal = {
    imagePath: string;
    onConfirm: (blob: Blob) => Promise<unknown>;
    onClose: () => void;
};

export const CropImageModal = ({imagePath, onConfirm, onClose}: CropModal) => {
    const [naturalSize, setNaturalSize] = useState<NaturalSize | null>(null);
    const [baseScale, setBaseScale] = useState<number>(1);
    const [zoom, setZoom] = useState<number>(1);
    const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
    const [uploading, setUploading] = useState<boolean>(false);

    const imgRef = useRef<HTMLImageElement>(null);
    const dragState = useRef<DragState | null>(null);

    const clampOffset = useCallback(
        (next: Offset, currentZoom: number, size: NaturalSize | null): Offset => {
            if (!size) return next;
            const scale = baseScale * currentZoom;
            const scaledW = size.w * scale;
            const scaledH = size.h * scale;
            const maxX = Math.max(0, (scaledW - CROP_SIZE) / 2);
            const maxY = Math.max(0, (scaledH - CROP_SIZE) / 2);
            return {
                x: Math.min(maxX, Math.max(-maxX, next.x)),
                y: Math.min(maxY, Math.max(-maxY, next.y)),
            };
        },
        [baseScale],
    );

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        dragState.current = {
            startX: e.clientX,
            startY: e.clientY,
            startOffset: offset,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!dragState.current || !naturalSize) return;
        const dx = e.clientX - dragState.current.startX;
        const dy = e.clientY - dragState.current.startY;
        const next: Offset = {
            x: dragState.current.startOffset.x + dx,
            y: dragState.current.startOffset.y + dy,
        };
        setOffset(clampOffset(next, zoom, naturalSize));
    };

    const onPointerUp = () => {
        dragState.current = null;
    };

    const handleImgLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const target = e.currentTarget;
        const w = target.naturalWidth;
        const h = target.naturalHeight;
        const scale = Math.max(CROP_SIZE / w, CROP_SIZE / h);
        setNaturalSize({ w, h });
        setBaseScale(scale);
        setZoom(1);
        setOffset({ x: 0, y: 0 });
    };

    const imgStyle: React.CSSProperties = naturalSize
        ? {
              width: naturalSize.w * baseScale * zoom,
              height: naturalSize.h * baseScale * zoom,
              transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
          }
        : { display: "none" };

    const handleZoomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const nextZoom = parseFloat(e.target.value);
        setZoom(nextZoom);
        if (naturalSize) {
            setOffset((prev) => clampOffset(prev, nextZoom, naturalSize));
        }
    };

    const handleSave = () => {
        if (!naturalSize || !imgRef.current || uploading) return;

        const canvas = document.createElement("canvas");
        canvas.width = OUTPUT_SIZE;
        canvas.height = OUTPUT_SIZE;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const exportScale = OUTPUT_SIZE / CROP_SIZE;
        const scale = baseScale * zoom * exportScale;
        const drawW = naturalSize.w * scale;
        const drawH = naturalSize.h * scale;

        const dx = OUTPUT_SIZE / 2 - drawW / 2 + offset.x * exportScale;
        const dy = OUTPUT_SIZE / 2 - drawH / 2 + offset.y * exportScale;

        ctx.save();
        ctx.drawImage(imgRef.current, dx, dy, drawW, drawH);
        ctx.restore();

        setUploading(true);
        canvas.toBlob((blob) => {
            if (!blob) {
                setUploading(false);
                return;
            }
            onConfirm(blob)
                .then(() => onClose())
                .catch(() => setUploading(false));
        }, 'image/jpeg');
    };

    return (
        <Modal onClose={() => !uploading && onClose()} className="crop-modal">
            <Modal.Header>Crop Photo</Modal.Header>
            <Modal.Body>
                <div
                    className="crop-modal__stage"
                    style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT }}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerLeave={onPointerUp}
                >
                    <img ref={imgRef} src={imagePath} alt="" onLoad={handleImgLoad} style={imgStyle} className="crop-modal__image" draggable={false} />
                    <div className="crop-modal__frame" style={{ width: CROP_SIZE, height: CROP_SIZE }}>
                        <span className="crop-modal__frame-hint">Drag to reposition</span>
                    </div>
                </div>
                <div className="crop-modal__zoom">
                    <span className="crop-modal__zoom-label">Zoom</span>
                    <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.01}
                        value={zoom}
                        onChange={handleZoomChange}
                        className="crop-modal__zoom-slider"
                        aria-label="Zoom"
                    />
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button color="outlined" onClick={() => onClose()} disabled={uploading}>Cancel</Button>
                <Button color="secondary" onClick={handleSave} loading={uploading}>Upload</Button>
            </Modal.Footer>
        </Modal>
    );
};
