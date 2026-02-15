import { useState } from "react";
import { format, addDays, setHours, setMinutes, isSameDay } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Field } from "@shared/schema";
import { useCreateBooking } from "@/hooks/use-bookings";
import { Loader2, CheckCircle2, Clock, Calendar as CalendarIcon, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingModalProps {
  field: Field;
  onClose: () => void;
}

export default function BookingModal({ field, onClose }: BookingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const createBooking = useCreateBooking();

  // Generate slots (mock availability for UI demo)
  const generateSlots = () => {
    const slots = [];
    for (let i = 8; i < 22; i++) {
      slots.push(`${i}:00`);
    }
    return slots;
  };

  const handleBook = () => {
    if (!date || !selectedSlot) return;

    const [hours] = selectedSlot.split(':').map(Number);
    const startDate = setMinutes(setHours(date, hours), 0);
    const endDate = setMinutes(setHours(date, hours + 1), 0);

    createBooking.mutate({
      fieldId: field.id,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
    }, {
      onSuccess: () => setStep(3)
    });
  };

  return (
    <div className="flex flex-col md:flex-row h-[600px]">
      {/* Sidebar Summary */}
      <div className="w-full md:w-1/3 bg-muted/30 p-6 border-r flex flex-col justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold mb-2">{field.name}</h2>
          <p className="text-muted-foreground text-sm mb-6">{field.location}</p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <CalendarIcon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="font-medium text-sm">{date ? format(date, "PPP") : "Select a date"}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Time</p>
                <p className="font-medium text-sm">{selectedSlot || "Select a time"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Price</p>
                <p className="font-medium text-sm">${field.pricePerHour}/hour</p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="font-medium">Total</span>
            <span className="text-xl font-bold text-primary">${field.pricePerHour}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <h3 className="text-lg font-bold mb-4">Select Date & Time</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => date < new Date()}
                  className="rounded-md border shadow-sm p-3 w-fit mx-auto md:mx-0"
                />
                
                <div className="space-y-3">
                  <p className="text-sm font-medium mb-2">Available Slots</p>
                  <div className="grid grid-cols-3 gap-2">
                    {generateSlots().map((slot) => (
                      <Button
                        key={slot}
                        variant={selectedSlot === slot ? "default" : "outline"}
                        className={cn(
                          "w-full text-sm",
                          selectedSlot === slot && "bg-primary text-primary-foreground"
                        )}
                        onClick={() => setSelectedSlot(slot)}
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
              <Button 
                size="lg" 
                onClick={() => setStep(2)} 
                disabled={!date || !selectedSlot}
                className="w-full md:w-auto"
              >
                Continue to Payment
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 h-full flex flex-col">
            <h3 className="text-lg font-bold">Review & Pay</h3>
            
            <div className="bg-secondary/50 p-6 rounded-xl space-y-4 border">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Field</span>
                <span className="font-medium">{field.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium">{date && format(date, "PPP")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time</span>
                <span className="font-medium">{selectedSlot} - {parseInt(selectedSlot!.split(':')[0]) + 1}:00</span>
              </div>
              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-bold">Total Due</span>
                <span className="text-2xl font-bold text-primary">${field.pricePerHour}</span>
              </div>
            </div>

            {/* Mock Payment Form */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Card Number</Label>
                <Input placeholder="0000 0000 0000 0000" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Expiry</Label>
                  <Input placeholder="MM/YY" />
                </div>
                <div className="space-y-2">
                  <Label>CVC</Label>
                  <Input placeholder="123" />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 mt-auto">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button 
                onClick={handleBook} 
                disabled={createBooking.isPending} 
                className="flex-1 shadow-lg shadow-primary/25"
              >
                {createBooking.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                ) : (
                  "Confirm Booking"
                )}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center justify-center h-full text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
            <p className="text-muted-foreground mb-8 max-w-xs mx-auto">
              You're all set to play on {format(date!, "PPP")} at {selectedSlot}.
            </p>
            <Button onClick={onClose} className="min-w-[150px]">Done</Button>
          </div>
        )}
      </div>
    </div>
  );
}
