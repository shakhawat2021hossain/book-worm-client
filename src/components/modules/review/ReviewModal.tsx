// Simple version with correct props
'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { createReview } from '@/services/review/postReview';

interface ReviewModalProps {
    bookId: string;
    bookTitle: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onReviewSubmitted?: () => void;
    userId: string;
}

export default function SimpleReviewModal({
    bookId,
    bookTitle,
    open,
    onOpenChange,
    onReviewSubmitted,
    userId,
}: ReviewModalProps) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!rating || !comment.trim()) {
            toast('Please complete all fields');
            return;
        }

        try {
            setIsSubmitting(true);
            const result = await createReview({
                book: bookId,
                user: userId,
                rating,
                comment: comment.trim(),
            });

            if (result) {
                toast('Review submitted!');
                setRating(0);
                setComment('');
                onOpenChange(false);
                onReviewSubmitted?.();
            }
        } catch (error) {
            toast('Failed to submit review');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-amber-200 max-w-md w-full p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-serif font-semibold text-amber-900">
                        Review "{bookTitle}"
                    </h3>
                    <p className="text-sm text-amber-600 mt-1">
                        Share your thoughts about this book
                    </p>
                </div>

                {/* Rating */}
                <div className="space-y-2">
                    <label className="text-sm text-amber-700">Rating</label>
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                onClick={() => setRating(star)}
                                className="p-1"
                                disabled={isSubmitting}
                            >
                                <Star
                                    className={`h-6 w-6 ${star <= rating
                                        ? 'text-amber-500 fill-amber-500'
                                        : 'text-amber-300'
                                        }`}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Comment */}
                <div className="space-y-2">
                    <label className="text-sm text-amber-700">Your Review</label>
                    <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What did you think of this book?"
                        className="bg-amber-50 border-amber-200 min-h-[100px]"
                        disabled={isSubmitting}
                    />
                </div>

                {/* Actions */}
                <div className="flex gap-3 justify-end">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                        className="border-amber-300 text-amber-700"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !rating || !comment.trim()}
                        className="bg-amber-700 hover:bg-amber-800 text-amber-50"
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit'}
                    </Button>
                </div>
            </div>
        </div>
    );
}