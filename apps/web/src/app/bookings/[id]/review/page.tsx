"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Star, Loader2, CheckCircle, ArrowLeft } from "lucide-react";
import api from "@/lib/api";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";

interface Booking {
  _id: string;
  service: { name: string };
  vehicle: { make: string; model: string; year: number; color?: string };
  worker: { firstName: string; lastName: string };
  createdAt: string;
}

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await api.get(`/bookings/${id}`);
        setBooking(res.data);
      } catch {
        toast.error("Failed to load booking details");
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/reviews", {
        bookingId: id,
        rating,
        comment: comment.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 py-10">
          <Link
            href={`/bookings/${id}`}
            className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to booking
          </Link>

          {loading ? (
            <div className="glass rounded-2xl p-12 flex flex-col items-center gap-4">
              <Loader2 className="animate-spin text-blue-400" size={32} />
              <p className="text-white/60">Loading booking details...</p>
            </div>
          ) : submitted ? (
            <div className="glass rounded-2xl p-12 flex flex-col items-center gap-4 text-center">
              <CheckCircle className="text-green-400" size={56} />
              <h1 className="text-2xl font-bold text-white">
                Thank you for your review!
              </h1>
              <p className="text-white/60">
                Your feedback helps us improve our service.
              </p>
              <Link
                href="/bookings"
                className="btn-primary px-6 py-3 rounded-xl text-white font-medium mt-4"
              >
                View My Bookings
              </Link>
            </div>
          ) : booking ? (
            <>
              <div className="glass rounded-2xl p-6 mb-6">
                <h2 className="text-white/50 text-xs uppercase tracking-wider mb-3">
                  Booking Summary
                </h2>
                <div className="space-y-2">
                  <div className="flex justify-between text-white">
                    <span className="text-white/60">Service</span>
                    <span className="font-medium">{booking.service.name}</span>
                  </div>
                  <div className="flex justify-between text-white">
                    <span className="text-white/60">Vehicle</span>
                    <span className="font-medium">
                      {booking.vehicle.year}{" "}
                      {booking.vehicle.make}{" "}
                      {booking.vehicle.model}
                      {booking.vehicle.color
                        ? ` (${booking.vehicle.color})`
                        : ""}
                    </span>
                  </div>
                  <div className="flex justify-between text-white">
                    <span className="text-white/60">Worker</span>
                    <span className="font-medium">
                      {booking.worker.firstName} {booking.worker.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between text-white">
                    <span className="text-white/60">Date</span>
                    <span className="font-medium">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="glass rounded-2xl p-6 space-y-6"
              >
                <div>
                  <label className="block text-white/50 text-xs uppercase tracking-wider mb-3">
                    Your Rating
                  </label>
                  <div className="flex gap-3 justify-center">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseEnter={() => setHovered(s)}
                        onMouseLeave={() => setHovered(0)}
                        onClick={() => setRating(s)}
                        className="transition-transform hover:scale-110 focus:outline-none"
                      >
                        <Star
                          size={40}
                          className={
                            s <= (hovered || rating)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-white/20"
                          }
                        />
                      </button>
                    ))}
                  </div>
                  {rating > 0 && (
                    <p className="text-center text-white/50 text-sm mt-2">
                      {rating === 1 && "Poor"}
                      {rating === 2 && "Fair"}
                      {rating === 3 && "Good"}
                      {rating === 4 && "Very Good"}
                      {rating === 5 && "Excellent"}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-white/50 text-xs uppercase tracking-wider mb-2">
                    Comment (optional)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    placeholder="Share your experience..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-400/50 resize-none transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-primary py-3 rounded-xl text-white font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Submitting...
                    </>
                  ) : (
                    "Submit Review"
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="glass rounded-2xl p-12 text-center text-white/60">
              Booking not found.
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}
