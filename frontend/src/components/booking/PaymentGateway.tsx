/**
 * PaymentGateway — Phase 2.8
 *
 * Comprehensive, interactive Indonesian & International payment gateway (Step 3).
 * Supports:
 *   - Virtual Account (BCA, Mandiri, BNI, BRI) with auto-generated VA, copy button, and instructions.
 *   - QRIS / E-Wallet (GoPay, OVO, Dana, ShopeePay) with dynamic QR code & 15m countdown.
 *   - Credit / Debit Card (Visa, MasterCard, JCB) with form formatting & security trust badges.
 *   - Pay on Arrival (Cash/Card at Check-In) with reservation policy notice.
 *
 * Features realistic simulated processing delay, optional edge-case failure toggle,
 * and seamless integration with bookingService.
 */

import { useState, useEffect } from 'react';
import type { Accommodation, AccommodationUnit } from '@/types/accommodation';
import type { PaymentMethod, PaymentStatus } from '@/types/payment';
import type { BookingGuestDetails } from './GuestInformationForm';
import { calculatePriceBreakdown } from '@/utils/pricing';
import { formatIDR } from '@/utils/currency';
import { Button } from '@/components/ui/Button';

interface PaymentGatewayProps {
  accommodation: Accommodation;
  unit: AccommodationUnit;
  checkIn: string;
  checkOut: string;
  guestDetails: BookingGuestDetails;
  onBack: () => void;
  onPaymentSuccess: (method: PaymentMethod, status: PaymentStatus) => Promise<void> | void;
}

type BankOption = 'bca' | 'mandiri' | 'bni' | 'bri';

const BANK_DETAILS: Record<
  BankOption,
  { name: string; prefix: string; color: string; fee: string }
> = {
  bca: { name: 'BCA Virtual Account', prefix: '8277', color: 'bg-blue-600', fee: 'Free' },
  mandiri: { name: 'Mandiri Bill', prefix: '8870', color: 'bg-amber-600', fee: 'Free' },
  bni: { name: 'BNI Virtual Account', prefix: '9881', color: 'bg-teal-600', fee: 'Free' },
  bri: { name: 'BRIVA (BRI)', prefix: '7001', color: 'bg-blue-700', fee: 'Free' },
};

export function PaymentGateway({
  unit,
  checkIn,
  checkOut,
  guestDetails,
  onBack,
  onPaymentSuccess,
}: PaymentGatewayProps) {
  const breakdown = calculatePriceBreakdown(unit.pricePerNight, checkIn, checkOut);
  const grandTotal = breakdown.grandTotal;

  // Selected payment tab
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('bank_transfer');
  const [selectedBank, setSelectedBank] = useState<BankOption>('bca');
  const [copiedVa, setCopiedVa] = useState(false);

  // Credit card form state
  const [cardName, setCardName] = useState(guestDetails.fullName);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});

  // Simulation controls
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('Connecting to payment gateway...');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // QRIS countdown timer (15 minutes in seconds)
  const [qrisSecondsLeft, setQrisSecondsLeft] = useState(15 * 60);

  useEffect(() => {
    if (selectedMethod !== 'e_wallet') return;
    const interval = setInterval(() => {
      setQrisSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [selectedMethod]);

  const formatCountdown = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Generate deterministic VA code from bank prefix + guest phone suffix
  const phoneDigits = guestDetails.phone.replace(/\D/g, '').slice(-8) || '12345678';
  const virtualAccountNumber = `${BANK_DETAILS[selectedBank].prefix} 0812 ${phoneDigits.slice(0, 4)} ${phoneDigits.slice(4, 8)}`;

  const handleCopyVa = () => {
    const cleanVa = virtualAccountNumber.replace(/\s/g, '');
    navigator.clipboard.writeText(cleanVa);
    setCopiedVa(true);
    setTimeout(() => setCopiedVa(false), 2500);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
    if (cardErrors.cardNumber) {
      setCardErrors((prev) => ({ ...prev, cardNumber: '' }));
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (val.length >= 3) {
      val = `${val.slice(0, 2)}/${val.slice(2, 4)}`;
    }
    setCardExpiry(val);
    if (cardErrors.cardExpiry) {
      setCardErrors((prev) => ({ ...prev, cardExpiry: '' }));
    }
  };

  const validateCardForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!cardName.trim()) {
      errors.cardName = 'Cardholder name is required';
    }
    const cleanNum = cardNumber.replace(/\s/g, '');
    if (!cleanNum || cleanNum.length < 15) {
      errors.cardNumber = 'Please enter a valid 16-digit card number';
    }
    if (!cardExpiry || cardExpiry.length < 5) {
      errors.cardExpiry = 'Expiry must be MM/YY';
    }
    if (!cardCvv || cardCvv.length < 3) {
      errors.cardCvv = 'CVV must be 3 or 4 digits';
    }
    setCardErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProceedPayment = async () => {
    setErrorMessage(null);

    if (selectedMethod === 'credit_card') {
      if (!validateCardForm()) return;
    }

    setIsProcessing(true);
    setProcessingMessage('Connecting to secure payment gateway...');

    // Phase 1 of simulation
    await new Promise((resolve) => setTimeout(resolve, 600));
    setProcessingMessage('Authorizing transaction with provider...');

    // Phase 2 of simulation
    await new Promise((resolve) => setTimeout(resolve, 700));

    if (simulateFailure) {
      setIsProcessing(false);
      setErrorMessage(
        'Simulated Payment Failure: The transaction was declined by the test bank gateway. Your account was not charged. Please try again or switch payment methods.',
      );
      return;
    }

    setProcessingMessage('Reservation confirmed! Finalizing your booking...');
    await new Promise((resolve) => setTimeout(resolve, 500));

    const status: PaymentStatus =
      selectedMethod === 'credit_card' || selectedMethod === 'e_wallet' ? 'paid' : 'pending';

    try {
      await onPaymentSuccess(selectedMethod, status);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to complete booking reservation with the server.',
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-warm-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                Step 3 of 3
              </span>
              <span className="text-xs text-warm-500">• Secure Payment</span>
            </div>
            <h2 className="text-2xl font-bold text-brand-950">Select Payment Method</h2>
          </div>
          <Button variant="outline" size="sm" onClick={onBack} disabled={isProcessing}>
            ← Back to Review
          </Button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm space-y-2 animate-in fade-in"
          >
            <div className="flex items-center gap-2 font-semibold">
              <span className="text-base">⚠️</span> Payment Authorization Failed
            </div>
            <p className="text-xs text-red-700 leading-relaxed">{errorMessage}</p>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                className="border-red-300 text-red-800 hover:bg-red-100 text-xs py-1"
                onClick={() => setErrorMessage(null)}
              >
                Dismiss & Try Again
              </Button>
            </div>
          </div>
        )}

        {/* Payment Method Selector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {/* Virtual Account */}
          <button
            type="button"
            onClick={() => {
              setSelectedMethod('bank_transfer');
              setErrorMessage(null);
            }}
            className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${selectedMethod === 'bank_transfer'
              ? 'border-brand-600 bg-brand-50/50 shadow-sm ring-2 ring-brand-500/20'
              : 'divide-warm-200 hover:border-warm-300 hover:bg-warm-50/60'
              }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">🏦</span>
                <span className="text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  Auto-Verify
                </span>
              </div>
              <h3 className="font-bold text-sm text-brand-950">Virtual Account</h3>
              <p className="text-xs text-warm-500 mt-1">BCA, Mandiri, BNI, BRI</p>
            </div>
            <div className="mt-4 pt-3 border-t border-warm-100 text-2xs text-warm-600 flex items-center justify-between">
              <span>No convenience fee</span>
              {selectedMethod === 'bank_transfer' && <span className="text-brand-700 font-bold">✓ Selected</span>}
            </div>
          </button>

          {/* QRIS / E-Wallet */}
          <button
            type="button"
            onClick={() => {
              setSelectedMethod('e_wallet');
              setErrorMessage(null);
            }}
            className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${selectedMethod === 'e_wallet'
              ? 'border-brand-600 bg-brand-50/50 shadow-sm ring-2 ring-brand-500/20'
              : 'divide-warm-200 hover:border-warm-300 hover:bg-warm-50/60'
              }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">📱</span>
                <span className="text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                  Instant
                </span>
              </div>
              <h3 className="font-bold text-sm text-brand-950">QRIS / E-Wallet</h3>
              <p className="text-xs text-warm-500 mt-1">GoPay, OVO, Dana, ShopeePay</p>
            </div>
            <div className="mt-4 pt-3 border-t border-warm-100 text-2xs text-warm-600 flex items-center justify-between">
              <span>Scan & Pay</span>
              {selectedMethod === 'e_wallet' && <span className="text-brand-700 font-bold">✓ Selected</span>}
            </div>
          </button>

          {/* Credit / Debit Card */}
          <button
            type="button"
            onClick={() => {
              setSelectedMethod('credit_card');
              setErrorMessage(null);
            }}
            className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${selectedMethod === 'credit_card'
              ? 'border-brand-600 bg-brand-50/50 shadow-sm ring-2 ring-brand-500/20'
              : 'divide-warm-200 hover:border-warm-300 hover:bg-warm-50/60'
              }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">💳</span>
                <span className="text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                  3D Secure
                </span>
              </div>
              <h3 className="font-bold text-sm text-brand-950">Credit / Debit Card</h3>
              <p className="text-xs text-warm-500 mt-1">Visa, MasterCard, JCB, Amex</p>
            </div>
            <div className="mt-4 pt-3 border-t border-warm-100 text-2xs text-warm-600 flex items-center justify-between">
              <span>Instant Confirmation</span>
              {selectedMethod === 'credit_card' && <span className="text-brand-700 font-bold">✓ Selected</span>}
            </div>
          </button>

          {/* Pay on Arrival */}
          <button
            type="button"
            onClick={() => {
              setSelectedMethod('cash');
              setErrorMessage(null);
            }}
            className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${selectedMethod === 'cash'
              ? 'border-brand-600 bg-brand-50/50 shadow-sm ring-2 ring-brand-500/20'
              : 'divide-warm-200 hover:border-warm-300 hover:bg-warm-50/60'
              }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">🛎️</span>
                <span className="text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                  At Check-in
                </span>
              </div>
              <h3 className="font-bold text-sm text-brand-950">Pay at Hotel</h3>
              <p className="text-xs text-warm-500 mt-1">Cash or Card upon Arrival</p>
            </div>
            <div className="mt-4 pt-3 border-t border-warm-100 text-2xs text-warm-600 flex items-center justify-between">
              <span>Reserve now, pay later</span>
              {selectedMethod === 'cash' && <span className="text-brand-700 font-bold">✓ Selected</span>}
            </div>
          </button>
        </div>

        {/* Dynamic Detail Card Based on Selected Method */}
        <div className="mt-8 p-6 md:p-8 rounded-2xl bg-warm-50/70 border divide-warm-200">
          {/* Method 1: Virtual Account */}
          {selectedMethod === 'bank_transfer' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-base text-brand-950">Select Your Bank</h3>
                <p className="text-xs text-warm-600 mt-1">
                  Choose your preferred Indonesian banking partner to generate your dedicated Virtual Account number.
                </p>

                {/* Bank Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  {(Object.keys(BANK_DETAILS) as BankOption[]).map((bankKey) => {
                    const isSelected = selectedBank === bankKey;
                    return (
                      <button
                        key={bankKey}
                        type="button"
                        onClick={() => setSelectedBank(bankKey)}
                        className={`p-3 rounded-xl border text-center font-semibold text-xs transition-all cursor-pointer ${isSelected
                          ? 'bg-white border-brand-600 text-brand-950 shadow-xs ring-2 ring-brand-500/20'
                          : 'bg-white/60 divide-warm-200 text-warm-700 hover:bg-white hover:border-warm-300'
                          }`}
                      >
                        <div className="font-bold text-sm">{bankKey.toUpperCase()}</div>
                        <div className="text-3xs text-warm-500 font-normal mt-0.5">Virtual Account</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* VA Display Box */}
              <div className="p-5 rounded-2xl bg-white border divide-warm-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-2xs font-semibold text-warm-500 uppercase tracking-wider">
                      {BANK_DETAILS[selectedBank].name} Number
                    </span>
                    <div className="font-mono text-xl sm:text-2xl font-bold text-brand-950 tracking-wide mt-0.5">
                      {virtualAccountNumber}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyVa}
                    className="self-start sm:self-center"
                  >
                    {copiedVa ? '✓ Copied to Clipboard!' : '📋 Copy Number'}
                  </Button>
                </div>

                <div className="pt-3 border-t border-warm-100 flex flex-wrap items-center justify-between gap-2 text-xs text-warm-600">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Account Name: <strong>NYH RESIDENCE BALI</strong></span>
                  </div>
                  <div className="text-amber-700 font-medium bg-amber-50 px-2.5 py-1 rounded-full text-2xs border border-amber-200">
                    ⏱️ Pay within 24 hours of booking
                  </div>
                </div>
              </div>

              {/* Instructions Accordion / Details */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-brand-950 uppercase tracking-wider">
                  Payment Instructions
                </h4>
                <div className="text-xs text-warm-600 space-y-1.5 bg-white p-4 rounded-xl border divide-warm-200">
                  <p>1. Open your <strong>{selectedBank.toUpperCase()} Mobile Banking</strong> or visit any nearest ATM.</p>
                  <p>2. Navigate to <strong>Transfer / Pay → Virtual Account</strong>.</p>
                  <p>3. Enter the VA Number <strong>{virtualAccountNumber.replace(/\s/g, '')}</strong> and confirm the exact total amount: <strong>{formatIDR(grandTotal)}</strong>.</p>
                  <p>4. Once paid, the system automatically marks your reservation as confirmed in real-time.</p>
                </div>
              </div>
            </div>
          )}

          {/* Method 2: QRIS / E-Wallet */}
          {selectedMethod === 'e_wallet' && (
            <div className="space-y-6">
              <div className="text-center sm:text-left">
                <h3 className="font-bold text-base text-brand-950">Scan QRIS to Pay</h3>
                <p className="text-xs text-warm-600 mt-1">
                  Scan using GoPay, OVO, Dana, ShopeePay, BCA Mobile, Livin’ Mandiri, or any QRIS-compatible app.
                </p>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-8 justify-center p-6 bg-white rounded-2xl border divide-warm-200">
                {/* SVG QR Code Simulation */}
                <div className="relative p-4 bg-white rounded-2xl border-2 border-brand-900 shadow-sm flex flex-col items-center">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="font-black text-brand-950 text-xs tracking-tighter">QRIS</span>
                    <span className="text-3xs text-warm-500 font-semibold uppercase">National Standard</span>
                  </div>

                  {/* Stylized QR Matrix */}
                  <svg
                    className="w-48 h-48"
                    viewBox="0 0 200 200"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Background */}
                    <rect width="200" height="200" fill="white" />
                    {/* Corner Position Detection Patterns */}
                    <rect x="15" y="15" width="50" height="50" rx="6" fill="#0d1b2a" />
                    <rect x="23" y="23" width="34" height="34" rx="4" fill="white" />
                    <rect x="29" y="29" width="22" height="22" rx="2" fill="#0d1b2a" />

                    <rect x="135" y="15" width="50" height="50" rx="6" fill="#0d1b2a" />
                    <rect x="143" y="23" width="34" height="34" rx="4" fill="white" />
                    <rect x="149" y="29" width="22" height="22" rx="2" fill="#0d1b2a" />

                    <rect x="15" y="135" width="50" height="50" rx="6" fill="#0d1b2a" />
                    <rect x="23" y="143" width="34" height="34" rx="4" fill="white" />
                    <rect x="29" y="149" width="22" height="22" rx="2" fill="#0d1b2a" />

                    {/* QR Matrix Grid Pattern (Decorative Data Blocks) */}
                    <rect x="75" y="20" width="10" height="10" fill="#0d1b2a" />
                    <rect x="95" y="20" width="10" height="10" fill="#0d1b2a" />
                    <rect x="115" y="20" width="10" height="10" fill="#0d1b2a" />
                    <rect x="85" y="35" width="10" height="10" fill="#0d1b2a" />
                    <rect x="105" y="35" width="10" height="10" fill="#0d1b2a" />

                    <rect x="75" y="55" width="10" height="10" fill="#0d1b2a" />
                    <rect x="95" y="55" width="10" height="10" fill="#0d1b2a" />
                    <rect x="115" y="55" width="10" height="10" fill="#0d1b2a" />

                    <rect x="20" y="75" width="10" height="10" fill="#0d1b2a" />
                    <rect x="40" y="75" width="10" height="10" fill="#0d1b2a" />
                    <rect x="80" y="75" width="40" height="10" fill="#0d1b2a" />
                    <rect x="135" y="75" width="10" height="10" fill="#0d1b2a" />
                    <rect x="155" y="75" width="25" height="10" fill="#0d1b2a" />

                    {/* Center Logo Area */}
                    <rect x="78" y="78" width="44" height="44" rx="8" fill="#1b4965" />
                    <text
                      x="100"
                      y="105"
                      fill="white"
                      fontSize="14"
                      fontWeight="bold"
                      textAnchor="middle"
                      fontFamily="system-ui"
                    >
                      NYH
                    </text>

                    <rect x="20" y="95" width="25" height="10" fill="#0d1b2a" />
                    <rect x="55" y="95" width="10" height="10" fill="#0d1b2a" />
                    <rect x="135" y="95" width="20" height="10" fill="#0d1b2a" />
                    <rect x="165" y="95" width="15" height="10" fill="#0d1b2a" />

                    <rect x="20" y="115" width="10" height="10" fill="#0d1b2a" />
                    <rect x="45" y="115" width="20" height="10" fill="#0d1b2a" />
                    <rect x="75" y="135" width="10" height="10" fill="#0d1b2a" />
                    <rect x="95" y="135" width="20" height="10" fill="#0d1b2a" />
                    <rect x="125" y="135" width="10" height="10" fill="#0d1b2a" />
                    <rect x="145" y="135" width="35" height="10" fill="#0d1b2a" />

                    <rect x="85" y="155" width="20" height="10" fill="#0d1b2a" />
                    <rect x="115" y="155" width="10" height="10" fill="#0d1b2a" />
                    <rect x="135" y="155" width="20" height="10" fill="#0d1b2a" />
                    <rect x="75" y="175" width="30" height="10" fill="#0d1b2a" />
                    <rect x="125" y="175" width="15" height="10" fill="#0d1b2a" />
                    <rect x="155" y="175" width="25" height="10" fill="#0d1b2a" />
                  </svg>

                  <div className="mt-2 text-3xs font-semibold text-warm-500 uppercase tracking-widest">
                    NMID: ID1029384756102
                  </div>
                </div>

                {/* QR Timer & Instructions */}
                <div className="space-y-4 max-w-sm text-center md:text-left">
                  <div>
                    <span className="text-2xs font-semibold text-warm-500 uppercase tracking-wider">
                      Payment Time Remaining
                    </span>
                    <div className="text-3xl font-mono font-bold text-amber-700 mt-0.5">
                      {formatCountdown(qrisSecondsLeft)}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-warm-50 border divide-warm-200 text-xs space-y-1.5 text-warm-700">
                    <p className="font-semibold text-brand-950">Amount to Pay:</p>
                    <p className="text-lg font-bold text-brand-700 font-mono">
                      {formatIDR(grandTotal)}
                    </p>
                    <p className="text-2xs text-warm-500 pt-1">
                      No additional transaction fees apply. Once paid, confirmation triggers immediately.
                    </p>
                  </div>

                  <div className="flex items-center justify-center md:justify-start gap-2 text-2xs text-warm-500">
                    <span>Supported:</span>
                    <span className="px-1.5 py-0.5 rounded bg-warm-100 font-medium">GoPay</span>
                    <span className="px-1.5 py-0.5 rounded bg-warm-100 font-medium">OVO</span>
                    <span className="px-1.5 py-0.5 rounded bg-warm-100 font-medium">Dana</span>
                    <span className="px-1.5 py-0.5 rounded bg-warm-100 font-medium">ShopeePay</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Method 3: Credit / Debit Card */}
          {selectedMethod === 'credit_card' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-base text-brand-950">Credit or Debit Card Details</h3>
                <p className="text-xs text-warm-600 mt-1">
                  We accept Visa, MasterCard, JCB, and American Express. Secured with 256-bit SSL encryption.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cardholder Name */}
                <div className="md:col-span-2">
                  <label htmlFor="card-name" className="block text-xs font-semibold text-warm-800 mb-1">
                    Cardholder Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="card-name"
                    type="text"
                    value={cardName}
                    onChange={(e) => {
                      setCardName(e.target.value);
                      if (cardErrors.cardName) setCardErrors((prev) => ({ ...prev, cardName: '' }));
                    }}
                    placeholder="Name as printed on card"
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors ${cardErrors.cardName ? 'border-red-500 bg-red-50/50' : 'border-warm-300 bg-white'
                      }`}
                  />
                  {cardErrors.cardName && (
                    <p className="text-2xs text-red-600 mt-1 font-medium">{cardErrors.cardName}</p>
                  )}
                </div>

                {/* Card Number */}
                <div className="md:col-span-2">
                  <label htmlFor="card-number" className="block text-xs font-semibold text-warm-800 mb-1">
                    Card Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="card-number"
                      type="text"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="4532 •••• •••• ••••"
                      maxLength={19}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors ${cardErrors.cardNumber ? 'border-red-500 bg-red-50/50' : 'border-warm-300 bg-white'
                        }`}
                    />
                    <span className="absolute right-3 top-2.5 text-lg">💳</span>
                  </div>
                  {cardErrors.cardNumber && (
                    <p className="text-2xs text-red-600 mt-1 font-medium">{cardErrors.cardNumber}</p>
                  )}
                </div>

                {/* Expiry Date */}
                <div>
                  <label htmlFor="card-expiry" className="block text-xs font-semibold text-warm-800 mb-1">
                    Expiration (MM/YY) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="card-expiry"
                    type="text"
                    value={cardExpiry}
                    onChange={handleExpiryChange}
                    placeholder="12/28"
                    maxLength={5}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors ${cardErrors.cardExpiry ? 'border-red-500 bg-red-50/50' : 'border-warm-300 bg-white'
                      }`}
                  />
                  {cardErrors.cardExpiry && (
                    <p className="text-2xs text-red-600 mt-1 font-medium">{cardErrors.cardExpiry}</p>
                  )}
                </div>

                {/* CVV */}
                <div>
                  <label htmlFor="card-cvv" className="block text-xs font-semibold text-warm-800 mb-1">
                    Security Code (CVV) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="card-cvv"
                    type="password"
                    value={cardCvv}
                    onChange={(e) => {
                      setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                      if (cardErrors.cardCvv) setCardErrors((prev) => ({ ...prev, cardCvv: '' }));
                    }}
                    placeholder="•••"
                    maxLength={4}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors ${cardErrors.cardCvv ? 'border-red-500 bg-red-50/50' : 'border-warm-300 bg-white'
                      }`}
                  />
                  {cardErrors.cardCvv && (
                    <p className="text-2xs text-red-600 mt-1 font-medium">{cardErrors.cardCvv}</p>
                  )}
                </div>
              </div>

              {/* Security badges */}
              <div className="pt-2 flex items-center gap-4 text-warm-500 text-xs border-t divide-warm-200">
                <div className="flex items-center gap-1">
                  <span>🔒</span>
                  <span className="font-medium">256-Bit TLS Encryption</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>🛡️</span>
                  <span className="font-medium">PCI-DSS Level 1 Compliant</span>
                </div>
              </div>
            </div>
          )}

          {/* Method 4: Pay on Arrival */}
          {selectedMethod === 'cash' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-base text-brand-950">Pay Upon Arrival</h3>
                <p className="text-xs text-warm-600 mt-1">
                  Pay with Indonesian Rupiah (cash) or credit card when you arrive at our front desk in Bali.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border divide-warm-200 text-xs space-y-3 text-warm-700">
                <div className="flex items-center gap-2 text-brand-950 font-bold">
                  <span>🛎️</span>
                  <span>Front Desk Check-in Policies</span>
                </div>
                <ul className="space-y-1.5 list-disc list-inside text-warm-600">
                  <li>Your room reservation will be held guaranteed until <strong>21:00 WITA</strong> on your check-in date.</li>
                  <li>Please present a valid government-issued ID (Passport for foreigners, KTP for Indonesian citizens) upon arrival.</li>
                  <li>Total payable amount at reception: <strong>{formatIDR(grandTotal)}</strong>.</li>
                  <li>Free cancellation available up to 48 hours prior to arrival date.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Test Simulator Toggle (For development and review verification) */}
        <div className="mt-6 pt-4 border-t border-warm-100 flex items-center justify-between flex-wrap gap-3">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-warm-600 select-none">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="rounded border-warm-300 text-brand-700 focus:ring-brand-500"
            />
            <span>🧪 Simulate test gateway decline (for error recovery verification)</span>
          </label>
          <span className="text-2xs text-warm-400">Phase 2.8 Mock Gateway</span>
        </div>

        {/* Action Button */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-2xs text-warm-500 uppercase tracking-wider font-semibold">
              Total Amount
            </div>
            <div className="text-2xl font-bold text-brand-950 font-mono">
              {formatIDR(grandTotal)}
            </div>
          </div>

          <Button
            type="button"
            size="lg"
            className="w-full sm:w-auto px-8 shadow-sm text-base"
            disabled={isProcessing}
            onClick={handleProceedPayment}
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Processing...
              </span>
            ) : selectedMethod === 'cash' ? (
              'Confirm Reservation (Pay on Arrival) →'
            ) : (
              `Pay Now (${formatIDR(grandTotal)}) →`
            )}
          </Button>
        </div>
      </div>

      {/* Processing Modal Overlay */}
      {isProcessing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl border border-warm-100">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto text-3xl">
              <span className="animate-spin text-2xl">⏳</span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-brand-950">Authorizing Payment</h3>
              <p className="text-xs text-warm-600 mt-2 min-h-8  flex items-center justify-center">
                {processingMessage}
              </p>
            </div>
            <div className="w-full bg-warm-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-brand-600 h-1.5 rounded-full animate-pulse w-3/4 mx-auto"></div>
            </div>
            <p className="text-3xs text-warm-400">
              Please do not close or refresh this browser tab.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
