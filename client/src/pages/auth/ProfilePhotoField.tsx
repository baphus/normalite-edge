import React, { useRef, useState } from 'react';
import { Camera, UserRound } from 'lucide-react';
import { MAX_IMAGE_BYTES, uploadProfilePictureBeforeRegistration } from '@/lib/upload';
import ImageCropDialog from '@/components/ui/image-crop-dialog';

interface ProfilePhotoFieldProps {
    suggestedPicture: string | null;
    uploadedPicture: string;
    onUploadedPictureChange: (url: string) => void;
    onError: (message: string) => void;
}

/**
 * Optional profile photo picker shared by the staff profile form and the
 * reviewee onboarding steps. Only a cropped-and-uploaded picture is reported
 * back; the provider suggestion is only ever displayed.
 */
export const ProfilePhotoField: React.FC<ProfilePhotoFieldProps> = ({
    suggestedPicture,
    uploadedPicture,
    onUploadedPictureChange,
    onError,
}) => {
    const [isUploadingPicture, setIsUploadingPicture] = useState(false);
    const [imgError, setImgError] = useState(false);
    const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
    const [showCropDialog, setShowCropDialog] = useState(false);
    const profileImageInputRef = useRef<HTMLInputElement>(null);

    const handleProfilePictureSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            onError('Please select an image file.');
            return;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            onError('Image must be 1.5MB or smaller.');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setCropImageSrc(reader.result as string);
            setShowCropDialog(true);
        };
        reader.readAsDataURL(file);
        event.target.value = '';
    };

    const handleCropComplete = async (croppedBlob: Blob) => {
        try {
            setIsUploadingPicture(true);
            const file = new File([croppedBlob], 'profile-pic.jpg', { type: 'image/jpeg' });
            const secureUrl = await uploadProfilePictureBeforeRegistration(file);
            onUploadedPictureChange(secureUrl);
            setImgError(false);
        } catch {
            onError('Failed to upload profile picture. Please try again.');
        } finally {
            setIsUploadingPicture(false);
            setCropImageSrc(null);
        }
    };

    const displayPicture = uploadedPicture || suggestedPicture || '';

    return (
        <>
            <div className="flex flex-col items-center gap-2">
                <div className="group relative">
                    {displayPicture && !imgError ? (
                        <img
                            src={displayPicture}
                            alt="Profile"
                            className="h-24 w-24 rounded-full border-2 border-primary object-cover"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary bg-primary/10 text-primary">
                            <UserRound size={40} />
                        </div>
                    )}
                    <button
                        type="button"
                        aria-label="Change profile photo"
                        onClick={() => profileImageInputRef.current?.click()}
                        className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm transition-colors group-hover:text-primary"
                    >
                        <Camera size={14} />
                    </button>
                </div>
                <button
                    type="button"
                    onClick={() => profileImageInputRef.current?.click()}
                    disabled={isUploadingPicture}
                    className="text-xs font-semibold text-primary disabled:opacity-50"
                >
                    {isUploadingPicture
                        ? 'Uploading...'
                        : displayPicture && !imgError
                          ? 'Change profile photo'
                          : 'Add profile photo (optional)'}
                </button>
                <input
                    ref={profileImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureSelect}
                    className="hidden"
                />
            </div>

            {cropImageSrc && (
                <ImageCropDialog
                    open={showCropDialog}
                    onClose={() => {
                        setShowCropDialog(false);
                        setCropImageSrc(null);
                    }}
                    imageSrc={cropImageSrc}
                    onCropComplete={handleCropComplete}
                    aspect={1}
                    title="Crop profile photo"
                />
            )}
        </>
    );
};

export default ProfilePhotoField;
