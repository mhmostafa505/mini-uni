import { Button } from "../components/Button";
import { GraduationCap, ArrowRight, CheckCircle } from "lucide-react";

interface HomePageProps {
  onGetStarted: () => void;
}

export function HomePage({ onGetStarted }: HomePageProps) {
  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <div className="relative overflow-hidden">
        <div className="absolute inset-y-0 h-full w-full" aria-hidden="true">
          <div className="relative h-full">
            <svg
              className="absolute right-full transform translate-y-1/3 translate-x-1/4 md:translate-y-1/2 sm:translate-x-1/2 lg:translate-x-full"
              width={404}
              height={784}
              fill="none"
              viewBox="0 0 404 784"
            >
              <defs>
                <pattern
                  id="e229dbec-10e9-49ee-8ec3-0286ca089edf"
                  x={0}
                  y={0}
                  width={20}
                  height={20}
                  patternUnits="userSpaceOnUse"
                >
                  <rect
                    x={0}
                    y={0}
                    width={4}
                    height={4}
                    className="text-slate-200"
                    fill="currentColor"
                  />
                </pattern>
              </defs>
              <rect
                width={404}
                height={784}
                fill="url(#e229dbec-10e9-49ee-8ec3-0286ca089edf)"
              />
            </svg>
            <svg
              className="absolute left-full transform -translate-y-3/4 -translate-x-1/4 md:-translate-y-1/2 lg:-translate-x-1/2"
              width={404}
              height={784}
              fill="none"
              viewBox="0 0 404 784"
            >
              <defs>
                <pattern
                  id="d2a68204-c383-44b1-b99f-42ccff4e5365"
                  x={0}
                  y={0}
                  width={20}
                  height={20}
                  patternUnits="userSpaceOnUse"
                >
                  <rect
                    x={0}
                    y={0}
                    width={4}
                    height={4}
                    className="text-slate-200"
                    fill="currentColor"
                  />
                </pattern>
              </defs>
              <rect
                width={404}
                height={784}
                fill="url(#d2a68204-c383-44b1-b99f-42ccff4e5365)"
              />
            </svg>
          </div>
        </div>

        <div className="relative pt-11 pb-16 sm:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <GraduationCap className="h-10 w-10 text-primary" />
                <span className="ml-2 text-2xl font-bold text-slate-900">
                  Mini Uni
                </span>
              </div>
              <Button
                onClick={onGetStarted}
                className="px-8 py-3.5 text-[18px] font-medium"
              >
                Sign In
              </Button>
            </div>
          </div>

          <main className="mt-16 mx-auto max-w-7xl px-4 sm:mt-24">
            <div className="text-center">
              <h1 className="text-4xl tracking-tight font-extrabold text-slate-900 sm:text-5xl md:text-6xl">
                <span className="block xl:inline">
                  Manage your academic journey
                </span>{" "}
                <span className="block text-primary xl:inline">with ease</span>
              </h1>
              <p className="mt-3 max-w-md mx-auto text-base text-slate-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                Enroll in courses, view your schedule, and track your progress.
                The modern way to handle university enrollment.
              </p>
              <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
                <div className="rounded-md shadow">
                  <Button
                    onClick={onGetStarted}
                    className="w-full flex items-center justify-center px-8 py-3 text-base font-medium md:py-4 md:text-lg md:px-10"
                  >
                    Get started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-14 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-light text-primary mb-1.5">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium text-slate-900">
                Easy Enrollment
              </h3>
              <p className="mt-2 text-base text-slate-500">
                Sign up for classes with just a few clicks. Real-time
                availability checks.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-light text-primary mb-1.5">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium text-slate-900">
                Conflict Detection
              </h3>
              <p className="mt-2 text-base text-slate-500">
                Automatically prevents schedule overlaps so you can plan your
                perfect semester.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-light text-primary mb-1.5">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium text-slate-900">
                Instant Feedback
              </h3>
              <p className="mt-2 text-base text-slate-500">
                Know immediately if a course is full or if you're good to go.
              </p>
            </div>
          </div>
        </div>
      </div>
      <footer className="text-sm text-gray-500 text-center mt-10">
        &copy; All rights reserved.
      </footer>
    </div>
  );
}
