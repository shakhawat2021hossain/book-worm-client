'use client'

import { useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Check, X, Clock, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { IReview, ReviewStatus } from '@/types/review'
import { toast } from 'sonner'
import { updateReviewStatus } from '@/services/review/updateReview'
import { getPendingReviews } from '@/services/review/getReview'

export default function ReviewsPage() {
    const [activeTab, setActiveTab] = useState<ReviewStatus>(ReviewStatus.pending)
    const [reviews, setReviews] = useState<IReview[]>([])
    const [loading, setLoading] = useState(false)

    // Fetch reviews based on tab
    const loadReviews = async (status: ReviewStatus) => {
        setLoading(true)
        try {
            const data = await getPendingReviews()
            setReviews(data as IReview[])
        } catch (error) {
            toast('Failed to load reviews')
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        loadReviews(activeTab)
    }, [])


    const handleStatusUpdate = async (reviewId: string, status: ReviewStatus) => {
        try {
            await updateReviewStatus({ id: reviewId, status })
            toast(`Review ${status} successfully`)
            // Remove from current list or update status
            setReviews(reviews.filter(review => review._id !== reviewId))
        } catch (error) {
            toast(`Failed to updated review status`)
        }
    }

    const getStatusBadge = (status: ReviewStatus) => {
        const variants = {
            [ReviewStatus.pending]: 'secondary',
            [ReviewStatus.approved]: 'default',
            [ReviewStatus.rejected]: 'destructive',
        } as const

        const icons = {
            [ReviewStatus.pending]: Clock,
            [ReviewStatus.approved]: Check,
            [ReviewStatus.rejected]: X,
        } as const

        const Icon = icons[status]

        return (
            <Badge variant={variants[status]}>
                <Icon className="mr-1 h-3 w-3" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        )
    }

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Moderate Reviews</h1>
                    <p className="text-gray-600">Approve or reject user reviews</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <div className="text-2xl font-bold">
                            {reviews.filter(r => r.status === ReviewStatus.pending).length}
                        </div>
                        <div className="text-sm text-gray-600">pending Reviews</div>
                    </div>
                </div>
            </div>

            <Tabs defaultValue={ReviewStatus.pending} onValueChange={(v) => {
                setActiveTab(v as ReviewStatus)
                loadReviews(v as ReviewStatus)
            }}>
                <TabsList>
                    <TabsTrigger value={ReviewStatus.pending}>
                        <Clock className="mr-2 h-4 w-4" />
                        pending
                    </TabsTrigger>
                    <TabsTrigger value={ReviewStatus.approved}>
                        <Check className="mr-2 h-4 w-4" />
                        Approved
                    </TabsTrigger>
                    <TabsTrigger value={ReviewStatus.rejected}>
                        <X className="mr-2 h-4 w-4" />
                        Rejected
                    </TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="space-y-4">
                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <Card key={i} className="animate-pulse">
                                    <CardContent className="h-32 bg-gray-100 rounded"></CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : reviews.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-4 text-lg font-medium text-gray-900">No reviews found</h3>
                                <p className="mt-2 text-gray-500">
                                    {activeTab === ReviewStatus.pending
                                        ? 'No pending reviews to moderate'
                                        : `No ${activeTab} reviews found`
                                    }
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        reviews.map((review) => (
                            <Card key={review._id}>
                                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                                    <div>
                                        <CardTitle className="text-base">{review.book.title}</CardTitle>
                                        <p className="text-sm text-gray-600">
                                            By {review.user.name} • {review.rating}/5 stars
                                        </p>
                                    </div>
                                    {getStatusBadge(review.status as ReviewStatus)}
                                </CardHeader>
                                <CardContent>
                                    <p className="text-gray-700 mb-4">{review.comment}</p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-500">
                                            {formatDate(review.createdAt)}
                                        </span>
                                        {review.status === ReviewStatus.pending && (
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleStatusUpdate(review._id, ReviewStatus.approved)}
                                                >
                                                    <Check className="mr-1 h-4 w-4" />
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => handleStatusUpdate(review._id, ReviewStatus.rejected)}
                                                >
                                                    <X className="mr-1 h-4 w-4" />
                                                    Reject
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}