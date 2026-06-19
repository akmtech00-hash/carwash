import { CheckCircle, Clock, Car, CreditCard, MapPin } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface StepIndicatorProps {
  currentStep: number;
}

const steps = [
  { label: 'Service', icon: Car },
  { label: 'Vehicle', icon: Car },
  { label: 'Schedule', icon: Clock },
  { label: 'Location', icon: MapPin },
  { label: 'Payment', icon: CreditCard },
];

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep;

        return (
          <div key={step.label} className="flex items-center flex-1 last:flex-initial">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isCompleted
                    ? 'bg-success text-white'
                    : isCurrent
                    ? 'bg-cyan text-navy ring-4 ring-cyan/20'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span className={`text-xs mt-2 font-medium ${isCurrent ? 'text-navy' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`flex-1 h-1 mx-2 rounded ${isCompleted ? 'bg-success' : 'bg-gray-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
