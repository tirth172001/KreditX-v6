import { useEffect, useMemo, useRef, useState } from "react"
import {
  BadgeCheck,
  BatteryMedium,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  CreditCard,
  EyeOff,
  IndianRupee,
  Landmark,
  LoaderCircle,
  ScanFace,
  SignalHigh,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
  Wifi,
  X,
} from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"
import {
  calculateTotalDownPayment,
  clampLoanAmount,
  calculateMonthlyEmi,
  createDefaultSession,
  EmiApi,
  formatCurrency,
  getEligibilityStages,
  getOfferById,
  PAYMENT_OPTIONS,
  SELFIE_PROCESSING_MS,
  TRUST_MARKERS,
  type DigilockerFlowStage,
  type EmiSessionState,
  type EmiStep,
  type Gender,
  type MaritalStatus,
  type Offer,
  type OfferSelection,
  type ApplicantProfile,
  type LoadingStageStatus,
  buildTransactionSummary,
  UPI_APPS,
} from "@/lib/emi-flow"

const STORAGE_KEY = "kreditx-emi-prototype-v1"
const DEFAULT_UPI_APP = "BHIM UPI"
const EXIT_REASONS = [
  "Need more time",
  "I want another payment option",
  "I need to review my details",
  "I am not ready to continue",
] as const
const STEP_PATHS: Record<EmiStep, string> = {
  checkout: "/",
  details: "/emi/details",
  loading: "/emi/loading",
  offer: "/emi/offer",
  "other-offers": "/emi/offers",
  aadhaar: "/emi/aadhaar",
  digilocker: "/emi/digilocker",
  "selfie-guidance": "/emi/selfie/guidance",
  "selfie-capture": "/emi/selfie/capture",
  "selfie-review": "/emi/selfie/review",
  "selfie-processing": "/emi/selfie/verifying",
  autopay: "/emi/autopay",
  "beam-approval": "/emi/autopay/approval",
  "mandate-success": "/emi/autopay/success",
  review: "/emi/review",
  success: "/emi/success",
}

const AADHAAR_VERIFIED_STEPS = new Set<EmiStep>([
  "selfie-guidance",
  "selfie-capture",
  "selfie-review",
  "selfie-processing",
  "autopay",
  "beam-approval",
  "mandate-success",
  "review",
  "success",
])

const SELFIE_READY_STEPS = new Set<EmiStep>(["selfie-review", "selfie-processing"])

const SELFIE_VERIFIED_STEPS = new Set<EmiStep>([
  "autopay",
  "beam-approval",
  "mandate-success",
  "review",
  "success",
])

const MANDATE_SELECTED_STEPS = new Set<EmiStep>([
  "beam-approval",
  "mandate-success",
  "review",
  "success",
])

const MANDATE_AUTHORISED_STEPS = new Set<EmiStep>([
  "mandate-success",
  "review",
  "success",
])

function getStepFromPath(pathname: string): EmiStep {
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname
  const entry = Object.entries(STEP_PATHS).find(([, path]) => path === normalizedPath)
  return (entry?.[0] as EmiStep | undefined) ?? "checkout"
}

function normalizeSessionForStep(session: EmiSessionState, step: EmiStep): EmiSessionState {
  const activeOffer = getOfferById(session.offers, session.selection.offerId)
  const normalizedSelection: OfferSelection = {
    ...session.selection,
    loanAmount: clampLoanAmount(activeOffer, session.selection.loanAmount),
    tenureMonths: activeOffer.tenureOptions.includes(session.selection.tenureMonths)
      ? session.selection.tenureMonths
      : activeOffer.tenureOptions[0],
  }

  const nextSession: EmiSessionState = {
    ...session,
    step,
    selection: normalizedSelection,
  }

  if (step === "loading" && !nextSession.eligibility.startedAt) {
    nextSession.eligibility = {
      ...nextSession.eligibility,
      startedAt: Date.now(),
    }
  }

  if (step === "digilocker") {
    nextSession.kyc = {
      ...nextSession.kyc,
      aadhaar:
        nextSession.kyc.aadhaar === "cancelled"
          ? "cancelled"
          : nextSession.kyc.aadhaar === "verified"
            ? "verified"
            : "redirecting",
    }
    nextSession.digilockerMessage =
      nextSession.digilockerMessage ?? "DigiLocker opened in a secure browser tab."
    nextSession.digilockerStage = nextSession.digilockerStage ?? "captcha"
  }

  if (AADHAAR_VERIFIED_STEPS.has(step)) {
    nextSession.kyc = {
      ...nextSession.kyc,
      aadhaar: "verified",
    }
    nextSession.digilockerMessage =
      nextSession.digilockerMessage ?? "Aadhaar verification completed successfully."
  }

  if (SELFIE_VERIFIED_STEPS.has(step)) {
    nextSession.kyc = {
      ...nextSession.kyc,
      selfie: "verified",
    }
  } else if (SELFIE_READY_STEPS.has(step)) {
    nextSession.kyc = {
      ...nextSession.kyc,
      selfie: "captured",
    }
  }

  if (MANDATE_SELECTED_STEPS.has(step)) {
    nextSession.selectedUpiApp = nextSession.selectedUpiApp ?? DEFAULT_UPI_APP
  }

  if (MANDATE_AUTHORISED_STEPS.has(step)) {
    nextSession.mandateStatus = "authorised"
  }

  if (step === "success" && !nextSession.success) {
    nextSession.success = {
      bookingReference: "KRX-2026-0319",
      downPaymentAmount: calculateTotalDownPayment(
        nextSession.merchant.productPrice,
        nextSession.selection.loanAmount
      ),
    }
  }

  return nextSession
}

function loadInitialSession(): EmiSessionState {
  const storedSession = loadStoredSession()

  if (typeof window === "undefined") {
    return storedSession
  }

  return normalizeSessionForStep(storedSession, getStepFromPath(window.location.pathname))
}

function loadStoredSession(): EmiSessionState {
  if (typeof window === "undefined") {
    return createDefaultSession()
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEY)
  if (!rawValue) {
    return createDefaultSession()
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<EmiSessionState>
    const defaults = createDefaultSession()

    return {
      ...defaults,
      ...parsed,
      merchant: { ...defaults.merchant, ...parsed.merchant },
      profile: { ...defaults.profile, ...parsed.profile },
      offers:
        Array.isArray(parsed.offers) && parsed.offers.length > 0
          ? parsed.offers
          : defaults.offers,
      selection: { ...defaults.selection, ...parsed.selection },
      eligibility: { ...defaults.eligibility, ...parsed.eligibility },
      kyc: { ...defaults.kyc, ...parsed.kyc },
      otp: { ...defaults.otp, ...parsed.otp },
      success: parsed.success ?? defaults.success,
      digilockerMessage: parsed.digilockerMessage ?? defaults.digilockerMessage,
      digilockerStage: parsed.digilockerStage ?? defaults.digilockerStage,
    }
  } catch {
    return createDefaultSession()
  }
}

function App() {
  const [session, setSession] = useState<EmiSessionState>(() => loadInitialSession())
  const [openSections, setOpenSections] = useState<string[]>(["additional"])
  const [now, setNow] = useState(() => Date.now())
  const [showUpiDrawer, setShowUpiDrawer] = useState(false)
  const [showOtpDrawer, setShowOtpDrawer] = useState(false)
  const [showExitDrawer, setShowExitDrawer] = useState(false)
  const [showImproveOfferDrawer, setShowImproveOfferDrawer] = useState(false)
  const [showOtherOffersDrawer, setShowOtherOffersDrawer] = useState(false)
  const [otpDraft, setOtpDraft] = useState("")
  const [otpError, setOtpError] = useState<string | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [capturedSelfie, setCapturedSelfie] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const activeOffer = useMemo(
    () => getOfferById(session.offers, session.selection.offerId),
    [session.offers, session.selection.offerId]
  )

  const transactionSummary = useMemo(
    () => buildTransactionSummary(session.merchant, activeOffer, session.selection),
    [session.merchant, activeOffer, session.selection]
  )

  const selfiePreview = useMemo(() => {
    if (capturedSelfie) {
      return capturedSelfie
    }

    return SELFIE_READY_STEPS.has(session.step) ? createPrototypeSelfieDataUri() : null
  }, [capturedSelfie, session.step])

  const eligibilityStages = useMemo(() => {
    if (!session.eligibility.startedAt) {
      return getEligibilityStages(0)
    }

    return getEligibilityStages(now - session.eligibility.startedAt)
  }, [now, session.eligibility.startedAt])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  }, [session])

  useEffect(() => {
    const nextPath = STEP_PATHS[session.step]

    if (window.location.pathname !== nextPath) {
      window.history.replaceState(null, "", nextPath)
    }
  }, [session.step])

  useEffect(() => {
    if (session.step !== "loading" || !session.eligibility.startedAt) {
      return undefined
    }

    const interval = window.setInterval(() => {
      setNow(Date.now())
    }, 250)

    return () => {
      window.clearInterval(interval)
    }
  }, [session.step, session.eligibility.startedAt])

  useEffect(() => {
    if (session.step !== "loading" || !session.eligibility.startedAt) {
      return undefined
    }

    const elapsed = Date.now() - session.eligibility.startedAt
    const remaining = Math.max(session.eligibility.durationMs - elapsed, 0)

    const timeout = window.setTimeout(() => {
      setSession((current) => {
        if (current.step !== "loading") {
          return current
        }

        return {
          ...current,
          step: "offer",
        }
      })
    }, remaining)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [session.eligibility.durationMs, session.eligibility.startedAt, session.step])

  useEffect(() => {
    if (session.step !== "selfie-processing") {
      return undefined
    }

    const timeout = window.setTimeout(async () => {
      await EmiApi.submitSelfie()

      setSession((current) => ({
        ...current,
        step: "autopay",
        kyc: {
          ...current.kyc,
          selfie: "verified",
        },
      }))
    }, SELFIE_PROCESSING_MS)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [session.step])

  useEffect(() => {
    const handlePopState = () => {
      const nextStep = getStepFromPath(window.location.pathname)

      setSession((current) => normalizeSessionForStep(current, nextStep))
    }

    window.addEventListener("popstate", handlePopState)

    return () => {
      window.removeEventListener("popstate", handlePopState)
    }
  }, [])

  useEffect(() => {
    if (session.step !== "selfie-capture") {
      stopStream(streamRef)
      return undefined
    }

    let isMounted = true

    const initialiseCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera access is not available in this browser.")
        return
      }

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
          },
          audio: false,
        })

        if (!isMounted) {
          stopStreamRef(mediaStream)
          return
        }

        streamRef.current = mediaStream

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream
          void videoRef.current.play()
        }
      } catch {
        setCameraError("We could not access the front camera. You can still continue with a fallback selfie preview.")
      }
    }

    void initialiseCamera()

    return () => {
      isMounted = false
      stopStream(streamRef)
    }
  }, [session.step])

  useEffect(() => {
    if (!showOtpDrawer) {
      return undefined
    }

    void EmiApi.sendOtp(session.profile.phone).then((otp) => {
      setSession((current) => ({
        ...current,
        otp,
      }))
    })

    return undefined
  }, [showOtpDrawer, session.profile.phone])

  const handleOtpDrawerChange = (open: boolean) => {
    setShowOtpDrawer(open)

    if (!open) {
      setOtpDraft("")
      setOtpError(null)
    }
  }

  const updateProfile = <K extends keyof ApplicantProfile>(
    field: K,
    value: ApplicantProfile[K]
  ) => {
    setSession((current) => ({
      ...current,
      profile: {
        ...current.profile,
        [field]: value,
      },
    }))
  }

  const startHostedFlow = async () => {
    setIsBusy(true)
    const freshSession = await EmiApi.createSession()
    setSession({
      ...freshSession,
      step: "details",
    })
    setOpenSections(["additional"])
    setIsBusy(false)
  }

  const checkEligibility = async () => {
    setIsBusy(true)
    const profile = await EmiApi.updateProfile(session.profile)
    const eligibility = await EmiApi.startEligibility()

    setSession((current) => ({
      ...current,
      profile,
      eligibility,
      step: "loading",
    }))
    setNow(eligibility.startedAt)
    setIsBusy(false)
  }

  const updateSelection = (offer: Offer, loanAmount: number, tenureMonths: number) => {
    const nextLoanAmount = clampLoanAmount(offer, loanAmount)
    const nextTenure = offer.tenureOptions.includes(tenureMonths)
      ? tenureMonths
      : offer.tenureOptions[0]

    setSession((current) => ({
      ...current,
      selection: {
        offerId: offer.id,
        loanAmount: nextLoanAmount,
        tenureMonths: nextTenure,
      },
    }))
  }

  const continueWithOffer = async () => {
    setIsBusy(true)
    const nextSelection = await EmiApi.selectOffer(session.selection)
    setSession((current) => ({
      ...current,
      selection: nextSelection,
      step: "aadhaar",
    }))
    setIsBusy(false)
  }

  const launchDigilocker = async () => {
    setIsBusy(true)
    const response = await EmiApi.startDigilocker()

    setSession((current) => ({
      ...current,
      step: "digilocker",
      kyc: {
        ...current.kyc,
        aadhaar: "redirecting",
      },
      digilockerMessage: response.message,
      digilockerStage: "captcha",
    }))
    setIsBusy(false)
  }

  const handleDigilockerReturn = (status: "verified" | "cancelled") => {
    setSession((current) => ({
      ...current,
      step: status === "verified" ? "selfie-guidance" : "aadhaar",
      kyc: {
        ...current.kyc,
        aadhaar: status,
      },
      digilockerStage: "captcha",
      digilockerMessage:
        status === "verified"
          ? "Aadhaar verification completed successfully."
          : "DigiLocker was closed before completion. Please retry when you are ready.",
    }))
  }

  const advanceDigilockerStage = (nextStage: DigilockerFlowStage) => {
    setSession((current) => ({
      ...current,
      digilockerStage: nextStage,
    }))
  }

  const capturePrototypeSelfie = () => {
    if (videoRef.current && videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
      const canvas = document.createElement("canvas")
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const context = canvas.getContext("2d")

      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
        const imageData = canvas.toDataURL("image/png")
        setCapturedSelfie(imageData)
      }
    } else {
      setCapturedSelfie(createPrototypeSelfieDataUri())
    }

    stopStream(streamRef)
    setSession((current) => ({
      ...current,
      step: "selfie-review",
      kyc: {
        ...current.kyc,
        selfie: "captured",
      },
    }))
  }

  const authoriseSelfie = () => {
    setSession((current) => ({
      ...current,
      step: "selfie-processing",
    }))
  }

  const authoriseMandate = () => {
    if (session.selectedUpiApp) {
      setShowOtpDrawer(false)
      setSession((current) => ({
        ...current,
        step: "mandate-success",
        mandateStatus: "authorised",
      }))
    }
  }

  const completeOtp = async () => {
    const verification = await EmiApi.verifyOtp(otpDraft)

    if (!verification.success) {
      setOtpError("Enter the full 6-digit OTP to continue.")
      return
    }

    setShowOtpDrawer(false)
    setSession((current) => ({
      ...current,
      step: "success",
      success: {
        bookingReference: "KRX-2026-0319",
        downPaymentAmount: calculateTotalDownPayment(
          current.merchant.productPrice,
          current.selection.loanAmount
        ),
      },
    }))
  }

  const restartPrototype = async () => {
    const restarted = await EmiApi.restart()
    setSession(restarted)
    setCapturedSelfie(null)
    setOpenSections(["additional"])
    setShowOtpDrawer(false)
    setShowUpiDrawer(false)
    setShowExitDrawer(false)
    setShowImproveOfferDrawer(false)
    setShowOtherOffersDrawer(false)
  }

  const exitToCheckout = async () => {
    await restartPrototype()
  }

  const closeFlowAction = (
    <Button
      variant="ghost"
      size="icon"
      className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
      onClick={() => setShowExitDrawer(true)}
    >
      <X className="size-5" />
    </Button>
  )

  const renderStep = () => {
    switch (session.step) {
      case "checkout":
        return (
          <CheckoutScreen
            context={session.merchant}
            onSelectEmi={startHostedFlow}
          />
        )
      case "details":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            title="Provide details and check eligibility"
            description="Most details are prefilled. Review them, update if required, and add the remaining information to check your eligibility."
            introClassName="mb-6"
            footer={
              <StickyFooter
                primaryLabel="Check eligibility"
                onPrimaryClick={checkEligibility}
                disabled={isBusy}
                helper="No impact on your credit score"
              />
            }
          >
            <div className="space-y-6">
              <Accordion
                multiple
                value={openSections}
                onValueChange={(value) => {
                  setOpenSections(value as string[])
                }}
                className="space-y-2"
              >
                <SectionAccordion
                  value="personal"
                  title="Personal details"
                >
                  <div className="grid gap-6">
                    <TextField
                      label="Phone number"
                      value={session.profile.phone}
                      onChange={(value) => updateProfile("phone", value)}
                    />
                    <TextField
                      label="Email ID"
                      value={session.profile.email}
                      onChange={(value) => updateProfile("email", value)}
                    />
                    <TextField
                      label="PAN"
                      value={session.profile.pan}
                      onChange={(value) => updateProfile("pan", value.toUpperCase())}
                    />
                    <TextField
                      label="Date of birth"
                      value={session.profile.dateOfBirth}
                      onChange={(value) => updateProfile("dateOfBirth", value)}
                      type="date"
                    />
                  </div>
                </SectionAccordion>
                <SectionAccordion
                  value="address"
                  title="Address details"
                >
                  <div className="grid gap-6">
                    <TextField
                      label="Address"
                      value={session.profile.addressLine1}
                      onChange={(value) => updateProfile("addressLine1", value)}
                    />
                    <TextField
                      label="City"
                      value={session.profile.city}
                      onChange={(value) => updateProfile("city", value)}
                    />
                    <TextField
                      label="State"
                      value={session.profile.state}
                      onChange={(value) => updateProfile("state", value)}
                    />
                    <TextField
                      label="Pincode"
                      value={session.profile.pincode}
                      onChange={(value) => updateProfile("pincode", value)}
                    />
                  </div>
                </SectionAccordion>
                <SectionAccordion value="additional" title="Additional details">
                  <div className="grid gap-6">
                    <CurrencyField
                      label="Monthly salary"
                      value={session.profile.monthlySalary}
                      onChange={(value) => updateProfile("monthlySalary", value)}
                    />
                    <ChoiceGroup
                      label="Select your marital status"
                      value={session.profile.maritalStatus}
                      options={["Single", "Married"]}
                      onChange={(value) =>
                        updateProfile("maritalStatus", value as MaritalStatus)
                      }
                    />
                    <ChoiceGroup
                      label="Select your gender"
                      value={session.profile.gender}
                      options={["Male", "Female", "Other"]}
                      onChange={(value) => updateProfile("gender", value as Gender)}
                    />
                  </div>
                </SectionAccordion>
              </Accordion>
              <Card className="rounded-none border-none bg-transparent p-0 shadow-none ring-0">
                <CardContent className="space-y-3 px-0 text-xs leading-4 text-muted-foreground">
                  <p>
                    By continuing, I agree to the CRIF terms and provide explicit consent
                    to fetch my credit information for this eligibility check.
                  </p>
                  <p>
                    I confirm my details are accurate, accept Croma and KreditX terms,
                    and confirm my annual household income is over ₹3 lakhs.
                  </p>
                </CardContent>
              </Card>
            </div>
          </HostedLayout>
        )
      case "loading":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            title=""
            description=""
            introClassName="hidden"
            footer={<TrustFooter markers={TRUST_MARKERS} minimal />}
            centered
          >
            <div className="flex min-h-full flex-col justify-center space-y-6">
              <div className="flex flex-col items-center text-center">
                <div className="rounded-full bg-primary/10 p-4 text-primary">
                  <Sparkles className="size-6" />
                </div>
                <div className="mt-4 space-y-1.5">
                  <h2 className="text-xl leading-7 font-semibold text-foreground">
                    We are checking your details
                  </h2>
                  <p className="text-sm leading-snug text-muted-foreground">
                    We are processing your request while we pull your soft bureau
                    and match you with lenders.
                  </p>
                </div>
              </div>
              <Card className="border-none bg-card py-0 shadow-xs ring-0">
                <CardContent className="p-4">
                  {eligibilityStages.map((stage) => (
                    <LoadingRow
                      key={stage.id}
                      label={stage.label}
                      status={stage.status}
                    />
                  ))}
                </CardContent>
              </Card>
            </div>
          </HostedLayout>
        )
      case "offer":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 2 of 6"
            title="Your best EMI offer is ready"
            description="Choose how much to convert into EMI, adjust the tenure, and review the exact down payment that will stay due at the end."
            footer={
              <StickyFooter
                primaryLabel="Confirm and proceed"
                onPrimaryClick={continueWithOffer}
                disabled={isBusy}
                helper={`Down payment ${formatCurrency(
                  transactionSummary.totalDownPayment
                )}`}
                helperIcon={false}
                helperAlign="left"
                secondaryLabel="Improve my offer"
                onSecondaryClick={() => setShowImproveOfferDrawer(true)}
              />
            }
          >
            <OfferScreen
              context={session.merchant}
              offer={activeOffer}
              selection={session.selection}
              summary={transactionSummary}
              onAmountChange={(value) =>
                updateSelection(activeOffer, value, session.selection.tenureMonths)
              }
              onTenureChange={(tenureMonths) =>
                updateSelection(activeOffer, session.selection.loanAmount, tenureMonths)
              }
              onShowAlternatives={() => setShowOtherOffersDrawer(true)}
            />
          </HostedLayout>
        )
      case "other-offers":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Other offers"
            title="See more EMI offers"
            description="These offers were not prioritised first, but you can still select any of them and return to the main offer page."
            footer={
              <StickyFooter
                primaryLabel="Go back to selected offer"
                onPrimaryClick={() =>
                  setSession((current) => ({ ...current, step: "offer" }))
                }
              />
            }
          >
            <div className="space-y-3">
              {session.offers.map((offer) => {
                const summary = buildTransactionSummary(session.merchant, offer, {
                  offerId: offer.id,
                  loanAmount:
                    offer.id === session.selection.offerId
                      ? session.selection.loanAmount
                      : offer.maxLoanAmount,
                  tenureMonths: offer.tenureOptions[0],
                })

                return (
                  <Card
                    key={offer.id}
                    className={cn(
                      "border-none bg-card shadow-sm ring-1 ring-border",
                      offer.id === session.selection.offerId && "ring-2 ring-primary/50"
                    )}
                  >
                    <CardHeader className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <CardTitle className="text-[18px]">{offer.lenderName}</CardTitle>
                          <CardDescription>{offer.priorityReason}</CardDescription>
                        </div>
                        <Badge className="bg-accent text-accent-foreground">
                          {offer.badge}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <SummaryRows
                        rows={[
                          ["Loan amount", formatCurrency(offer.maxLoanAmount)],
                          ["EMI", formatCurrency(summary.monthlyEmi)],
                          ["Tenure", `${summary.tenureMonths} months`],
                          ["Total down payment", formatCurrency(summary.totalDownPayment)],
                        ]}
                      />
                      <div className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                        {offer.whyNotPrioritised}
                      </div>
                      <Button
                        className="h-11 w-full rounded-xl"
                        onClick={() => {
                          updateSelection(offer, offer.maxLoanAmount, offer.tenureOptions[0])
                          setSession((current) => ({ ...current, step: "offer" }))
                        }}
                      >
                        Select this offer
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </HostedLayout>
        )
      case "aadhaar":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 3 of 6"
            title="Verify Aadhaar to continue"
            description="We will redirect you to DigiLocker to verify your Aadhaar, complete the OTP flow there, and return you to this checkout."
            footer={
              <StickyFooter
                primaryLabel="Continue to DigiLocker"
                onPrimaryClick={launchDigilocker}
                disabled={isBusy}
              />
            }
          >
            <GuidanceCard
              icon={<ScanFace className="size-7" />}
              steps={[
                "You will be redirected to DigiLocker in a secure tab.",
                "Enter your Aadhaar number and verify with OTP.",
                "Approve the consent and return to continue the EMI flow.",
              ]}
            />
          </HostedLayout>
        )
      case "digilocker":
        return (
          <DigiLockerScreen
            phone={session.profile.phone}
            stage={session.digilockerStage}
            onNextStage={advanceDigilockerStage}
            onAllow={() => handleDigilockerReturn("verified")}
            onReturn={() => handleDigilockerReturn("cancelled")}
            onClose={() => setShowExitDrawer(true)}
          />
        )
      case "selfie-guidance":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 4 of 6"
            title="Complete selfie verification"
            description="Take a clear selfie so we can run face match and liveness checks in the background."
            footer={
              <StickyFooter
                primaryLabel="Take selfie"
                onPrimaryClick={() => {
                  setCameraError(null)
                  setCapturedSelfie(null)
                  setSession((current) => ({ ...current, step: "selfie-capture" }))
                }}
              />
            }
          >
            <GuidanceCard
              icon={<Camera className="size-7" />}
              steps={[
                "Find a well-lit place with your face fully visible.",
                "Hold the phone at eye level and avoid blur or tilt.",
                "Keep your expression natural and remove face coverings.",
              ]}
              footer={
                <div className="flex items-center gap-2 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                  <BadgeCheck className="size-4 text-primary" />
                  Two lender offers remain active for this session.
                </div>
              }
            />
          </HostedLayout>
        )
      case "selfie-capture":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 4 of 6"
            title="Capture your selfie"
            description="We will open the front camera and keep the preview on-device until you confirm the selfie."
            footer={
              <StickyFooter
                primaryLabel="Capture selfie"
                onPrimaryClick={capturePrototypeSelfie}
              />
            }
          >
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-border bg-foreground">
                <div className="relative aspect-[3/4] w-full">
                  {capturedSelfie ? null : (
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  {cameraError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-foreground/90 px-8 text-center text-primary-foreground">
                      <Camera className="size-8 text-primary-foreground" />
                      <p className="text-sm leading-6">{cameraError}</p>
                    </div>
                  ) : (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-foreground/70 to-transparent p-5 text-sm text-primary-foreground/90">
                      Align your face inside the frame and look directly at the camera.
                    </div>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                className="h-11 w-full rounded-xl"
                onClick={() => {
                  setCapturedSelfie(null)
                  setSession((current) => ({ ...current, step: "selfie-guidance" }))
                }}
              >
                Back to guidance
              </Button>
            </div>
          </HostedLayout>
        )
      case "selfie-review":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 4 of 6"
            title="Confirm your selfie"
            description="We will verify this selfie in the background and continue automatically if it passes the basic checks."
            footer={
              <StickyFooter
                primaryLabel="Use this selfie"
                onPrimaryClick={authoriseSelfie}
              />
            }
          >
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-border bg-muted">
                <div className="aspect-[3/4] w-full bg-muted">
                  {selfiePreview ? (
                    <img
                      src={selfiePreview}
                      alt="Captured selfie preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Skeleton className="h-full w-full rounded-none" />
                    </div>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                className="h-11 w-full rounded-xl"
                onClick={() => {
                  setCapturedSelfie(null)
                  setSession((current) => ({ ...current, step: "selfie-capture" }))
                }}
              >
                Retake selfie
              </Button>
            </div>
          </HostedLayout>
        )
      case "selfie-processing":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 4 of 6"
            title="Verifying your selfie"
            description="We are running liveness and face-match checks in the background."
            centered
          >
            <Card className="border-none bg-card shadow-sm ring-1 ring-border">
              <CardContent className="flex flex-col items-center gap-4 px-6 py-10 text-center">
                <div className="rounded-full bg-primary/10 p-4 text-primary">
                  <LoaderCircle className="size-7 animate-spin" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-semibold text-foreground">
                    Matching your selfie
                  </p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    This takes a few seconds while we complete the background checks.
                  </p>
                </div>
              </CardContent>
            </Card>
          </HostedLayout>
        )
      case "autopay":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 5 of 6"
            title="Set up autopay"
            description="UPI Autopay is the only available mandate method for this checkout. We will take you through Beam and return you here."
            footer={
              <StickyFooter
                primaryLabel="Choose UPI app"
                onPrimaryClick={() => setShowUpiDrawer(true)}
              />
            }
          >
            <div className="space-y-4">
              <Card className="border-none bg-card shadow-sm ring-1 ring-border">
                <CardHeader>
                  <CardTitle className="text-[18px]">Autopay method</CardTitle>
                  <CardDescription>
                    UPI is available for this order.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SelectableRow
                    icon={<Smartphone className="size-5" />}
                    title="UPI"
                    description="Mandate setup via Beam with approval in your UPI app"
                    selected
                  />
                </CardContent>
              </Card>
              <Card className="border-none bg-[var(--color-accent)]/60 shadow-sm ring-1 ring-primary/10">
                <CardContent className="space-y-3 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <ShieldCheck className="size-4" />
                    Mandate summary
                  </div>
                  <SummaryRows
                    rows={[
                      ["Monthly EMI", formatCurrency(transactionSummary.monthlyEmi)],
                      ["Tenure", `${transactionSummary.tenureMonths} months`],
                      ["Debit date", transactionSummary.firstEmiDate],
                    ]}
                  />
                </CardContent>
              </Card>
            </div>
          </HostedLayout>
        )
      case "beam-approval":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 5 of 6"
            title="Approve the UPI mandate"
            description={`Beam will use ${session.selectedUpiApp} to create the mandate. The values below already reflect the EMI you selected.`}
            footer={
              <StickyFooter
                primaryLabel="Approve mandate"
                onPrimaryClick={() => setShowOtpDrawer(true)}
              />
            }
          >
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl bg-linear-to-br from-[#389f56] via-[#2d8f4a] to-[#176b32] p-5 text-white shadow-xl">
                <div className="flex items-center justify-between text-sm/6 text-white/80">
                  <span>gateway.plural.com</span>
                  <span>{session.selectedUpiApp}</span>
                </div>
                <div className="mt-8 flex flex-col items-center gap-4 text-center">
                  <div className="rounded-full bg-white/15 p-4">
                    <CheckCircle2 className="size-8" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xl font-semibold">Mandate request ready</p>
                    <p className="text-sm/6 text-white/80">
                      {formatCurrency(transactionSummary.monthlyEmi)} will be auto-debited every month.
                    </p>
                  </div>
                  <div className="rounded-xl bg-black/15 px-4 py-2 text-sm">
                    Starts on {transactionSummary.firstEmiDate}
                  </div>
                </div>
              </div>
              <Card className="border-none bg-card shadow-sm ring-1 ring-border">
                <CardContent className="space-y-4 px-4 py-4">
                  <SummaryRows
                    rows={[
                      ["Banking app", session.selectedUpiApp ?? "UPI"],
                      ["Mandate amount", formatCurrency(transactionSummary.monthlyEmi)],
                      ["Tenure", `${transactionSummary.tenureMonths} months`],
                      ["Transaction type", "UPI Autopay via Beam"],
                    ]}
                  />
                </CardContent>
              </Card>
            </div>
          </HostedLayout>
        )
      case "mandate-success":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Mandate complete"
            title="UPI Autopay is set up"
            description="The mandate is active. You can now review the final transaction and confirm the EMI booking."
            footer={
              <StickyFooter
                primaryLabel="Continue"
                onPrimaryClick={() =>
                  setSession((current) => ({ ...current, step: "review" }))
                }
              />
            }
            centered
          >
              <Card className="border-none bg-card shadow-sm ring-1 ring-border">
              <CardContent className="flex flex-col items-center gap-5 px-6 py-10 text-center">
                <div className="rounded-full bg-primary/10 p-4 text-primary">
                  <BadgeCheck className="size-8" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-semibold text-foreground">
                    Mandate created successfully
                  </p>
                  <p className="text-sm/6 text-muted-foreground">
                    {session.selectedUpiApp} will be used to auto-debit your EMI each month.
                  </p>
                </div>
                <div className="w-full rounded-xl bg-muted p-4">
                  <SummaryRows
                    rows={[
                      ["Monthly EMI", formatCurrency(transactionSummary.monthlyEmi)],
                      ["Debit date", transactionSummary.firstEmiDate],
                    ]}
                  />
                </div>
              </CardContent>
            </Card>
          </HostedLayout>
        )
      case "review":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="Step 6 of 6"
            title="Review and confirm transaction"
            description="Confirm the loan amount, remaining down payment, and autopay details before we finalise the EMI booking via OTP."
            footer={
              <StickyFooter
                primaryLabel="Complete transaction"
                onPrimaryClick={() => setShowOtpDrawer(true)}
                helper={`Down payment pending ${formatCurrency(
                  transactionSummary.totalDownPayment
                )}`}
              />
            }
          >
            <div className="space-y-4">
              <Card className="border-none bg-card shadow-sm ring-1 ring-border">
                <CardHeader>
                  <CardTitle className="text-[18px]">Order summary</CardTitle>
                  <CardDescription>{session.merchant.productName}</CardDescription>
                </CardHeader>
                <CardContent>
                  <SummaryRows
                    rows={[
                      ["Product price", formatCurrency(session.merchant.productPrice)],
                      ["Selected lender", activeOffer.lenderName],
                      ["Autopay mode", transactionSummary.autopayMode],
                    ]}
                  />
                </CardContent>
              </Card>
              <Card className="border-none bg-card shadow-sm ring-1 ring-border">
                <CardHeader>
                  <CardTitle className="text-[18px]">Loan split</CardTitle>
                </CardHeader>
                <CardContent>
                  <SummaryRows
                    rows={[
                      ["Loan amount", formatCurrency(transactionSummary.loanAmount)],
                      ["Monthly EMI", formatCurrency(transactionSummary.monthlyEmi)],
                      ["Tenure", `${transactionSummary.tenureMonths} months`],
                      ["First EMI date", transactionSummary.firstEmiDate],
                    ]}
                  />
                </CardContent>
              </Card>
              <Card className="border-none bg-card shadow-sm ring-1 ring-border">
                <CardHeader>
                  <CardTitle className="text-[18px]">Down payment split</CardTitle>
                </CardHeader>
                <CardContent>
                  <SummaryRows
                    rows={[
                      ["Base shortfall", formatCurrency(transactionSummary.baseShortfall)],
                      [
                        "Extra voluntary down payment",
                        formatCurrency(transactionSummary.extraDownPayment),
                      ],
                      [
                        "Total down payment due",
                        formatCurrency(transactionSummary.totalDownPayment),
                      ],
                    ]}
                    emphasisRow={2}
                  />
                </CardContent>
              </Card>
            </div>
          </HostedLayout>
        )
      case "success":
        return (
          <HostedLayout
            context={session.merchant}
            headerAction={closeFlowAction}
            progressLabel="EMI booked"
            title="Your EMI plan is confirmed"
            description="The EMI booking is complete. Pay the remaining down payment to finish this purchase."
            footer={
              <StickyFooter
                primaryLabel="Complete down payment"
                onPrimaryClick={restartPrototype}
              />
            }
            centered
          >
            <div className="space-y-5">
              <div className="flex justify-center">
                <div className="relative rounded-full bg-primary p-6 text-primary-foreground shadow-lg">
                  <Check className="size-10" />
                  <span className="absolute -right-1 top-2 size-3 rounded-full bg-amber-400" />
                  <span className="absolute -left-2 bottom-4 size-2 rounded-full bg-sky-400" />
                </div>
              </div>
              <div className="space-y-2 text-center">
                <h2 className="text-xl leading-7 font-semibold text-foreground">
                  EMI booked successfully
                </h2>
                <p className="text-sm/6 text-muted-foreground">
                  Booking reference {session.success?.bookingReference}. Continue to
                  the pending down payment to complete the purchase.
                </p>
              </div>
              <Card className="border-none bg-card shadow-sm ring-1 ring-border">
                <CardContent className="space-y-4 px-4 py-5">
                  <SummaryRows
                    rows={[
                      ["Loan booked", formatCurrency(transactionSummary.loanAmount)],
                      [
                        "Remaining down payment",
                        formatCurrency(session.success?.downPaymentAmount ?? 0),
                      ],
                      ["EMI starts", transactionSummary.firstEmiDate],
                    ]}
                    emphasisRow={1}
                  />
                </CardContent>
              </Card>
            </div>
          </HostedLayout>
        )
      default:
        return null
    }
  }

  return (
    <main className="h-dvh bg-background text-foreground">
      <div className="mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-background">
        {renderStep()}
      </div>

      <Drawer open={showUpiDrawer} onOpenChange={setShowUpiDrawer}>
        <DrawerContent className="mx-auto w-full max-w-[430px] rounded-t-2xl border-none bg-card">
          <DrawerHeader className="space-y-2 px-6 pt-5 text-left">
            <DrawerTitle>Select a UPI app</DrawerTitle>
            <DrawerDescription>
              Choose how you want to approve the Beam mandate.
            </DrawerDescription>
          </DrawerHeader>
          <div className="space-y-3 px-6 pb-2">
            {UPI_APPS.map((appName) => (
              <button
                key={appName}
                type="button"
                className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-4 py-4 text-left transition-colors hover:border-primary/30 hover:bg-accent/50"
                onClick={async () => {
                  setShowUpiDrawer(false)
                  await EmiApi.startAutopay(appName)
                  setSession((current) => ({
                    ...current,
                    step: "beam-approval",
                    selectedUpiApp: appName,
                  }))
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-primary/10 p-2 text-primary">
                    <Smartphone className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{appName}</p>
                    <p className="text-sm text-muted-foreground">Approve the mandate securely</p>
                  </div>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            ))}
          </div>
          <DrawerFooter className="px-6 pb-6">
            <Button
              variant="outline"
              className="h-11 rounded-xl"
              onClick={() => setShowUpiDrawer(false)}
            >
              Cancel
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <Drawer open={showExitDrawer} onOpenChange={setShowExitDrawer}>
        <DrawerContent className="mx-auto w-full max-w-[430px] rounded-t-2xl border-none bg-card">
          <DrawerHeader className="space-y-2 px-6 pt-5 text-left">
            <DrawerTitle>Leave EMI flow?</DrawerTitle>
            <DrawerDescription>
              Select a reason and we will take you back to checkout.
            </DrawerDescription>
          </DrawerHeader>
          <div className="space-y-3 px-6 pb-2">
            {EXIT_REASONS.map((reason) => (
              <button
                key={reason}
                type="button"
                className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-4 py-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-accent/50"
                onClick={() => void exitToCheckout()}
              >
                <span>{reason}</span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            ))}
          </div>
          <DrawerFooter className="px-6 pb-6">
            <Button
              variant="outline"
              className="h-11 rounded-xl"
              onClick={() => setShowExitDrawer(false)}
            >
              Stay on this page
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <Drawer open={showImproveOfferDrawer} onOpenChange={setShowImproveOfferDrawer}>
        <DrawerContent className="mx-auto w-full max-w-[430px] rounded-t-2xl border-none bg-card">
          <DrawerHeader className="space-y-2 px-6 pt-5 text-left">
            <DrawerTitle className="text-left">Improve your offer</DrawerTitle>
            <DrawerDescription className="text-left">
              You can share your bank statement securely through Account Aggregator.
            </DrawerDescription>
          </DrawerHeader>
          <div className="px-6 pb-2">
            <ul className="space-y-3 text-sm leading-6 text-muted-foreground">
              {[
                "Your statement is shared only with your consent.",
                "The fetch happens through the Account Aggregator network.",
                "This may improve your offer range, pricing, or approval confidence.",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-left">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gray-500" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <DrawerFooter className="px-6 pb-6">
            <Button
              className="h-11 rounded-lg"
              onClick={() => setShowImproveOfferDrawer(false)}
            >
              Share your bank statement
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <Drawer open={showOtherOffersDrawer} onOpenChange={setShowOtherOffersDrawer}>
        <DrawerContent className="mx-auto w-full max-w-[430px] rounded-t-2xl border-none bg-card">
          <DrawerHeader className="space-y-2 px-6 pt-5 text-left">
            <DrawerTitle className="text-left">Other offers</DrawerTitle>
            <DrawerDescription className="text-left">
              Compare lenders and select the offer you want to continue with.
            </DrawerDescription>
          </DrawerHeader>
          <div className="space-y-3 px-6 pb-2">
            {session.offers.map((offer) => (
              <OfferSelectionCard
                key={offer.id}
                offer={offer}
                selected={offer.id === session.selection.offerId}
                onSelect={() => {
                  updateSelection(
                    offer,
                    session.selection.loanAmount,
                    session.selection.tenureMonths
                  )
                  setShowOtherOffersDrawer(false)
                }}
              />
            ))}
          </div>
          <DrawerFooter className="px-6 pb-6">
            <Button
              variant="outline"
              className="h-11 rounded-lg"
              onClick={() => setShowOtherOffersDrawer(false)}
            >
              Close
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <Drawer open={showOtpDrawer} onOpenChange={handleOtpDrawerChange}>
        <DrawerContent className="mx-auto w-full max-w-[430px] rounded-t-2xl border-none bg-card">
          <DrawerHeader className="space-y-2 px-6 pt-5 text-left">
            <DrawerTitle>
              {session.step === "beam-approval"
                ? "Approve mandate with UPI PIN"
                : `OTP sent on ${session.otp.maskedPhone}`}
            </DrawerTitle>
            <DrawerDescription>
              {session.step === "beam-approval"
                ? "Enter the 4-digit UPI PIN to authorise the mandate."
                : "Enter the 6-digit OTP to complete this EMI transaction."}
            </DrawerDescription>
          </DrawerHeader>
          <div className="space-y-4 px-6 pb-2">
            <Label htmlFor="otp-input">
              {session.step === "beam-approval" ? "UPI PIN" : "Enter OTP"}
            </Label>
            <Input
              id="otp-input"
              inputMode="numeric"
              maxLength={session.step === "beam-approval" ? 4 : 6}
              value={otpDraft}
              onChange={(event) => {
                const nextValue = event.target.value.replace(/\D/g, "")
                setOtpError(null)
                setOtpDraft(nextValue)
              }}
              className="h-12 rounded-xl border-border text-center text-base tracking-[0.5em]"
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <button
                type="button"
                className="font-semibold text-primary"
                onClick={() => {
                  setOtpDraft("")
                  setOtpError(null)
                }}
              >
                Resend
              </button>
              <span>{session.otp.retriesRemaining} retries left</span>
            </div>
            {otpError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {otpError}
              </div>
            ) : null}
          </div>
          <DrawerFooter className="px-6 pb-6">
            <Button
              className="h-11 rounded-xl"
              onClick={() => {
                if (
                  session.step === "beam-approval" &&
                  otpDraft.length !== 4
                ) {
                  setOtpError("Enter the full 4-digit UPI PIN.")
                  return
                }

                if (session.step === "beam-approval") {
                  authoriseMandate()
                  handleOtpDrawerChange(false)
                  setOtpDraft("")
                  return
                }

                void completeOtp()
              }}
            >
              {session.step === "beam-approval" ? "Verify UPI PIN" : "Verify OTP"}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </main>
  )
}

function CheckoutScreen({
  context,
  onSelectEmi,
}: {
  context: EmiSessionState["merchant"]
  onSelectEmi: () => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="bg-primary px-4 pb-4 pt-[max(24px,env(safe-area-inset-top))] text-primary-foreground">
        <div className="flex items-center justify-between">
          <MerchantBrand light />
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-primary-foreground/10"
          >
            <X className="size-5" />
          </Button>
        </div>
        <div className="mt-4 space-y-2">
          <div>
            <p className="text-sm text-primary-foreground/70">Order total</p>
            <h1 className="mt-2 text-[34px] leading-9 font-semibold tracking-[-0.03em] text-primary-foreground">
              {formatCurrency(context.productPrice)}
            </h1>
          </div>
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl bg-primary-foreground/10 px-4 py-3 text-left"
          >
            <span className="text-sm text-primary-foreground/75">Order details</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-primary-foreground">
                {formatCurrency(context.productPrice)}
              </span>
              <ChevronRight className="size-4 text-primary-foreground/70" />
            </div>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-background px-4 pb-4 pt-4">
        <div className="mb-2 rounded-lg bg-card px-4 py-3 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">Contact and delivery details</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </div>
        </div>

        <div className="space-y-2">
          <p className="px-1 text-sm text-muted-foreground">Select a payment option</p>
          <Card className="border-none bg-card shadow-xs">
            <CardContent className="px-0 py-0">
              {PAYMENT_OPTIONS.map((option, index) => {
                const isEmi = option.id === "emi"
                return (
                  <div key={option.id}>
                    <button
                      type="button"
                      disabled={!isEmi}
                      onClick={isEmi ? onSelectEmi : undefined}
                      className={cn(
                        "flex w-full items-center justify-between px-4 py-3 text-left"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "rounded-full p-2",
                            isEmi
                              ? "bg-muted text-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {getPaymentIcon(option.id)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-foreground">
                              {option.title}
                            </p>
                            {isEmi ? (
                              <Badge className="bg-muted text-foreground">
                                Save ₹5,000
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </button>
                    {index < PAYMENT_OPTIONS.length - 1 ? <Separator /> : null}
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function HostedLayout({
  context,
  title,
  description,
  children,
  footer,
  progressLabel,
  headerAction,
  introClassName,
  centered = false,
}: {
  context: EmiSessionState["merchant"]
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
  progressLabel?: string
  headerAction?: React.ReactNode
  introClassName?: string
  centered?: boolean
}) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto bg-background",
          centered && "justify-center"
        )}
      >
        <div className="bg-primary px-4 pb-6 pt-[max(24px,env(safe-area-inset-top))] text-primary-foreground">
          <div className="flex items-center justify-between">
            <MerchantBrand light />
            {headerAction ? (
              headerAction
            ) : progressLabel ? (
              <Badge className="rounded-full bg-primary-foreground/10 px-3 py-1 text-primary-foreground hover:bg-primary-foreground/10">
                {progressLabel}
              </Badge>
            ) : null}
          </div>
          <button
            type="button"
            className="mt-4 flex w-full items-center justify-between rounded-xl bg-primary-foreground/10 px-4 py-3 text-left"
          >
            <span className="text-sm text-primary-foreground/75">Order details</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-primary-foreground">
                {formatCurrency(context.productPrice)}
              </span>
              <ChevronRight className="size-4 text-primary-foreground/70" />
            </div>
          </button>
        </div>

        <div
          className={cn(
            "flex flex-1 flex-col bg-background px-4 pt-5",
            centered && "justify-center"
          )}
        >
          <div className={cn("mb-6 space-y-1.5", introClassName)}>
            <h1 className="text-xl leading-7 font-semibold tracking-[-0.02em] text-foreground">
              {title}
            </h1>
            <p className="text-sm leading-snug text-muted-foreground">{description}</p>
          </div>
          <div className={cn("flex-1 pb-6", footer && "pb-8")}>{children}</div>
        </div>
      </div>

      {footer}
    </div>
  )
}

function MerchantBrand({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 place-items-center rounded-full border border-black/10 bg-card text-[22px] font-semibold text-primary shadow-sm">
        C
      </div>
      <span className={cn("text-[22px] leading-6 font-semibold", light ? "text-primary-foreground" : "text-primary")}>
        Croma
      </span>
    </div>
  )
}

function StickyFooter({
  primaryLabel,
  onPrimaryClick,
  helper,
  helperIcon = true,
  helperAlign = "center",
  secondaryLabel,
  onSecondaryClick,
  disabled = false,
}: {
  primaryLabel: string
  onPrimaryClick: () => void
  helper?: string
  helperIcon?: boolean
  helperAlign?: "center" | "left"
  secondaryLabel?: string
  onSecondaryClick?: () => void
  disabled?: boolean
}) {
  return (
    <div className="mt-auto border-t border-border bg-card px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-3 shadow-xs">
      {helper ? (
        <div
          className={cn(
            "mb-3 flex gap-2 text-sm text-muted-foreground",
            helperAlign === "center" ? "items-center justify-center text-center" : "items-start text-left"
          )}
        >
          {helperIcon ? <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" /> : null}
          <span>{helper}</span>
        </div>
      ) : null}
      <Button
        className="h-12 w-full rounded-lg text-sm"
        onClick={onPrimaryClick}
        disabled={disabled}
      >
        {primaryLabel}
      </Button>
      {secondaryLabel && onSecondaryClick ? (
        <Button
          variant="ghost"
          className="mt-2 h-11 w-full rounded-lg text-sm"
          onClick={onSecondaryClick}
        >
          {secondaryLabel}
        </Button>
      ) : null}
    </div>
  )
}

function TrustFooter({
  markers,
  minimal = false,
}: {
  markers: readonly string[]
  minimal?: boolean
}) {
  return (
    <div
      className={cn(
        "mt-auto px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-3",
        minimal ? "bg-background" : "border-t border-border bg-card shadow-xs"
      )}
    >
      <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
        {markers.map((marker) => (
          <div
            key={marker}
            className={cn(
              "flex items-center gap-2 px-3 py-3",
              minimal && "items-start px-0 py-0 text-left",
              !minimal && "rounded-xl bg-muted"
            )}
          >
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
            <span>{marker}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function SectionAccordion({
  value,
  title,
  children,
}: {
  value: string
  title: string
  children: React.ReactNode
}) {
  return (
    <AccordionItem value={value} className="overflow-hidden rounded-xl border-none bg-card shadow-xs">
      <AccordionTrigger className="px-4 pt-4 pb-4 hover:no-underline">
        <div className="text-left">
          <p className="text-sm font-semibold text-foreground">{title}</p>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pt-0 pb-4">
        <Separator />
        <div className="px-4 pt-6">
          {children}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 rounded-xl border-border bg-card px-4 text-sm shadow-none"
      />
    </div>
  )
}

function formatIndianNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value)
}

function CurrencyField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number | null
  onChange: (value: number | null) => void
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-4">
        <IndianRupee className="size-4 text-muted-foreground" />
        <Input
          type="text"
          inputMode="numeric"
          placeholder="Enter monthly salary"
          value={value === null ? "" : formatIndianNumber(value)}
          onChange={(event) => {
            const digitsOnly = event.target.value.replace(/\D/g, "")
            onChange(digitsOnly ? Number(digitsOnly) : null)
          }}
          className="h-full border-none px-0 text-sm shadow-none focus-visible:ring-0"
        />
      </div>
    </div>
  )
}

function ChoiceGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <RadioGroup
        value={value}
        onValueChange={(nextValue) => onChange(nextValue)}
        className="gap-3"
      >
        {options.map((option) => {
          const selected = option === value
          return (
            <label
              key={option}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 transition-colors",
                selected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-primary/20"
              )}
            >
              <RadioGroupItem value={option} />
              <span className="text-sm text-foreground">{option}</span>
            </label>
          )
        })}
      </RadioGroup>
    </div>
  )
}

function OfferScreen({
  context,
  offer,
  selection,
  summary,
  onAmountChange,
  onTenureChange,
  onShowAlternatives,
}: {
  context: EmiSessionState["merchant"]
  offer: Offer
  selection: OfferSelection
  summary: ReturnType<typeof buildTransactionSummary>
  onAmountChange: (value: number) => void
  onTenureChange: (tenureMonths: number) => void
  onShowAlternatives: () => void
}) {
  return (
    <div className="space-y-3">
      <Card className="border-none bg-card py-0 shadow-xs ring-0">
        <CardContent className="space-y-6 p-4">
          <div className="flex items-center gap-3">
            <BankLogo lenderName={offer.lenderName} />
            <p className="text-base leading-6 font-semibold text-foreground">
              {offer.lenderName}
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Loan amount</p>
              <p className="text-lg leading-7 font-semibold text-foreground">
                {formatCurrency(selection.loanAmount)}
              </p>
            </div>
            <div className="rounded-lg bg-muted p-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>More down payment</span>
                <span>More loan</span>
              </div>
              <Slider
                className="mt-4"
                value={[selection.loanAmount]}
                min={offer.minimumLoanAmount}
                max={offer.maxLoanAmount}
                step={5_000}
                onValueChange={(value) => {
                  const nextValue = Array.isArray(value) ? value[0] : value
                  onAmountChange(nextValue)
                }}
              />
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>{formatCurrency(offer.minimumLoanAmount)}</span>
                <span>{formatCurrency(offer.maxLoanAmount)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Choose tenure</p>
            <RadioGroup
              value={String(selection.tenureMonths)}
              onValueChange={(value) => onTenureChange(Number(value))}
              className="gap-3"
            >
              {offer.tenureOptions.map((tenure) => {
                const monthlyEmi = calculateMonthlyEmi(
                  selection.loanAmount,
                  tenure,
                  offer.apr
                )
                const selected = tenure === selection.tenureMonths

                return (
                  <label
                    key={tenure}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-4 rounded-lg border px-4 py-4 transition-colors",
                      selected
                        ? "border-foreground/15 bg-muted"
                        : "border-border bg-card hover:border-foreground/15"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem
                        value={String(tenure)}
                        className="data-checked:border-foreground data-checked:bg-foreground dark:data-checked:border-foreground dark:data-checked:bg-foreground"
                      />
                      <span className="text-sm leading-6 text-foreground">
                        {tenure} months
                      </span>
                    </div>
                    <span className="text-base leading-6 font-semibold text-foreground">
                      {formatCurrency(monthlyEmi)}
                    </span>
                  </label>
                )
              })}
            </RadioGroup>
          </div>

          <div className="rounded-lg bg-muted p-4">
            <SummaryRows
              rows={[
                ["Pay now", formatCurrency(summary.totalDownPayment)],
                ["Monthly EMI", formatCurrency(summary.monthlyEmi)],
                ["Product price", formatCurrency(context.productPrice)],
              ]}
              emphasisRow={0}
            />
          </div>
        </CardContent>
      </Card>

      <button
        type="button"
        onClick={onShowAlternatives}
        className="flex w-full items-center justify-between rounded-lg bg-card px-4 py-4 text-left shadow-xs"
      >
        <p className="text-sm leading-6 font-semibold text-foreground">See other offers</p>
        <ChevronRight className="size-4 text-muted-foreground" />
      </button>
    </div>
  )
}

function BankLogo({ lenderName }: { lenderName: string }) {
  const logoText = lenderName
    .replace("Bank", "")
    .replace("First", "")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 4)
    .toUpperCase()

  return (
    <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-xs leading-none font-semibold text-foreground">
      {logoText}
    </div>
  )
}

function OfferSelectionCard({
  offer,
  selected,
  onSelect,
}: {
  offer: Offer
  selected: boolean
  onSelect: () => void
}) {
  const minTenure = offer.tenureOptions[0]
  const maxTenure = offer.tenureOptions[offer.tenureOptions.length - 1]

  return (
    <Card className="border-none bg-card py-0 shadow-xs ring-1 ring-border">
      <CardContent className="p-0">
        <div className="flex items-start justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <BankLogo lenderName={offer.lenderName} />
            <div className="space-y-1">
              <p className="text-base leading-6 font-semibold text-foreground">
                {offer.lenderName}
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                Cardless EMI • Flexible repayment
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className={cn(
              "h-9 rounded-lg px-3 text-sm",
              selected && "border-foreground bg-foreground text-background hover:bg-foreground"
            )}
            onClick={onSelect}
          >
            {selected ? "Selected" : "Select"}
          </Button>
        </div>
        <Separator />
        <div className="grid grid-cols-3 gap-3 p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Loan amount</p>
            <p className="text-base leading-6 font-semibold text-foreground">
              {formatCurrency(offer.maxLoanAmount)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Tenure</p>
            <p className="text-base leading-6 font-semibold text-foreground">
              {minTenure}-{maxTenure} months
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Interest rate</p>
            <p className="text-base leading-6 font-semibold text-foreground">
              {offer.apr.toFixed(1)}%
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function DigiLockerScreen({
  phone,
  stage,
  onNextStage,
  onAllow,
  onReturn,
  onClose,
}: {
  phone: string
  stage: DigilockerFlowStage
  onNextStage: (stage: DigilockerFlowStage) => void
  onAllow: () => void
  onReturn: () => void
  onClose: () => void
}) {
  const [captchaValue, setCaptchaValue] = useState("FYUF3U")
  const [otpValue, setOtpValue] = useState("")
  const [pinValue, setPinValue] = useState("")
  const phoneDigits = phone.replace(/\D/g, "")
  const maskedPhone = `******${phoneDigits.slice(-4)}`

  return (
    <div className="flex h-full min-h-0 flex-col bg-muted/60">
      <div className="flex items-center justify-between bg-foreground px-4 py-3 text-background">
        <span className="text-sm leading-5 font-semibold">5:13 PM</span>
        <div className="flex items-center gap-2">
          <Wifi className="size-4" />
          <SignalHigh className="size-4" />
          <BatteryMedium className="size-4" />
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-background hover:bg-background/10 hover:text-background"
            onClick={onClose}
          >
            <X className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-6 pt-6">
        {stage === "consent" ? (
          <div className="pt-24">
            <DigiLockerConsentCard onAllow={onAllow} onDeny={onReturn} />
          </div>
        ) : (
          <>
            <DigiLockerBrandHeader />
            <div className="mt-6">
              <DigiLockerFormCard
                title={stage === "captcha" ? "Setu" : stage === "otp" ? "Setu" : "You are already registered with DigiLocker."}
                onReturn={onReturn}
              >
                {stage === "captcha" ? (
                  <div className="space-y-5">
                    <p className="text-sm leading-6 text-muted-foreground">
                      You are about to link your DigiLocker account with Setu application
                      of Brokentrusk Technologies Pvt Ltd. You will be signed up for
                      DigiLocker account if it does not exist.
                    </p>
                    <DigiLockerInput value={phoneDigits} readOnly />
                    <div className="space-y-3">
                      <p className="text-sm leading-6 text-foreground">
                        Please enter the following text in the box below:
                      </p>
                      <div className="grid grid-cols-[132px_1fr] gap-3">
                        <div className="flex h-14 items-center justify-center rounded-md border border-border bg-background text-sm tracking-[0.2em] text-muted-foreground">
                          F1J3U
                        </div>
                        <DigiLockerInput
                          value={captchaValue}
                          onChange={setCaptchaValue}
                        />
                      </div>
                      <button
                        type="button"
                        className="text-sm leading-6 text-primary"
                      >
                        Try another!
                      </button>
                    </div>
                    <Button
                      className="h-12 w-full rounded-lg"
                      onClick={() => onNextStage("otp")}
                    >
                      Next
                    </Button>
                  </div>
                ) : stage === "otp" ? (
                  <div className="space-y-5">
                    <p className="text-sm leading-6 text-muted-foreground">
                      UIDAI has sent a temporary OTP to your mobile ending in{" "}
                      {maskedPhone} (valid for 10 mins).
                    </p>
                    <DigiLockerInput
                      value={otpValue}
                      onChange={setOtpValue}
                      trailingIcon={<EyeOff className="size-4 text-muted-foreground" />}
                    />
                    <div className="space-y-0.5">
                      <p className="text-sm leading-6 text-foreground">
                        Wait few minutes for the OTP,
                      </p>
                      <p className="text-sm leading-6 font-semibold text-foreground">
                        do not refresh or close!
                      </p>
                    </div>
                    <Button
                      className="h-12 w-full rounded-lg"
                      onClick={() => onNextStage("pin")}
                    >
                      Continue
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <p className="text-sm leading-6 text-muted-foreground">
                      Please enter your 6 digit DigiLocker Security PIN
                    </p>
                    <DigiLockerInput
                      value={pinValue}
                      onChange={setPinValue}
                      trailingIcon={<EyeOff className="size-4 text-muted-foreground" />}
                    />
                    <button
                      type="button"
                      className="text-sm leading-6 text-primary"
                    >
                      Forgot security PIN?
                    </button>
                    <Button
                      className="h-12 w-full rounded-lg"
                      onClick={() => onNextStage("consent")}
                    >
                      Continue
                    </Button>
                  </div>
                )}
              </DigiLockerFormCard>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function DigiLockerBrandHeader() {
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-4 text-center">
      <div className="flex items-end gap-2">
        <div>
          <p className="text-[18px] leading-6 font-semibold text-sky-600">MeriPehchaan</p>
          <p className="text-[10px] leading-3 tracking-[0.16em] text-muted-foreground uppercase">
            National Single Sign-On Service
          </p>
        </div>
        <p className="text-[18px] leading-6 font-semibold text-orange-500">G20</p>
      </div>
      <p className="text-[11px] leading-4 text-muted-foreground">by</p>
      <p className="text-base leading-5 font-semibold text-violet-600">DigiLocker</p>
    </div>
  )
}

function DigiLockerFormCard({
  title,
  children,
  onReturn,
}: {
  title: string
  children: React.ReactNode
  onReturn: () => void
}) {
  return (
    <div className="rounded-lg border border-border bg-card shadow-xs">
      <div className="border-b-4 border-primary px-5 py-6">
        <div className="space-y-5">
          <h2 className="text-xl leading-7 font-semibold text-foreground">{title}</h2>
          {children}
        </div>
      </div>
      <div className="px-5 py-3 text-center">
        <button type="button" className="text-sm leading-6 text-primary" onClick={onReturn}>
          Return to Setu
        </button>
      </div>
    </div>
  )
}

function DigiLockerConsentCard({
  onAllow,
  onDeny,
}: {
  onAllow: () => void
  onDeny: () => void
}) {
  return (
    <div className="rounded-lg border border-border bg-card shadow-xs">
      <div className="border-b-4 border-primary px-5 py-6">
        <div className="space-y-6">
          <h2 className="text-xl leading-7 font-semibold text-foreground">Setu</h2>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet-600" />
            <p className="text-sm leading-7 text-foreground">
              You are providing your consent to share your Digilocker document with Setu.
            </p>
          </div>
          <div className="flex flex-col items-center gap-4">
            <Button className="h-11 rounded-full px-10" onClick={onAllow}>
              Allow
            </Button>
            <button type="button" className="text-sm leading-6 text-primary" onClick={onDeny}>
              Deny
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function DigiLockerInput({
  value,
  onChange,
  trailingIcon,
  readOnly = false,
}: {
  value: string
  onChange?: (value: string) => void
  trailingIcon?: React.ReactNode
  readOnly?: boolean
}) {
  return (
    <div className="flex h-12 items-center justify-between rounded-md border border-input bg-background px-3 shadow-[0_0_0_1px_color-mix(in_oklab,var(--ring)_35%,transparent)]">
      <input
        value={value}
        readOnly={readOnly}
        onChange={(event) => onChange?.(event.target.value)}
        className="h-full w-full bg-transparent text-base text-foreground outline-none"
      />
      {trailingIcon ? <span className="ml-3 shrink-0">{trailingIcon}</span> : null}
    </div>
  )
}

function GuidanceCard({
  icon,
  steps,
  footer,
}: {
  icon: React.ReactNode
  steps: string[]
  footer?: React.ReactNode
}) {
  return (
    <Card className="border-none bg-card shadow-sm ring-1 ring-border">
      <CardContent className="space-y-5 px-5 py-5">
        <div className="flex justify-center">
          <div className="rounded-full bg-primary/10 p-4 text-primary">{icon}</div>
        </div>
        <div className="space-y-3">
          {steps.map((step) => (
            <div key={step} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
              <p className="text-sm leading-6 text-foreground/80">{step}</p>
            </div>
          ))}
        </div>
        {footer}
      </CardContent>
    </Card>
  )
}

function SelectableRow({
  icon,
  title,
  description,
  selected = false,
}: {
  icon: React.ReactNode
  title: string
  description: string
  selected?: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-xl border px-4 py-4",
        selected ? "border-primary bg-primary/5" : "border-border bg-card"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-primary/10 p-2 text-primary">{icon}</div>
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {selected ? <CheckCircle2 className="size-5 text-primary" /> : <Circle className="size-5 text-border" />}
    </div>
  )
}

function SummaryRows({
  rows,
  emphasisRow,
}: {
  rows: Array<[string, string]>
  emphasisRow?: number
}) {
  return (
    <div className="space-y-3">
      {rows.map(([label, value], index) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">{label}</span>
          <span
            className={cn(
              "text-right text-sm text-foreground",
              emphasisRow === index ? "font-semibold text-primary" : "font-semibold"
            )}
          >
            {value}
          </span>
        </div>
      ))}
    </div>
  )
}

function LoadingRow({
  label,
  status,
}: {
  label: string
  status: LoadingStageStatus
}) {
  return (
    <div className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
      <div className="shrink-0 transition-all duration-300 ease-out">
        {status === "success" ? (
          <CheckCircle2 className="size-5 scale-100 text-primary opacity-100 transition-all duration-500 ease-out" />
        ) : status === "active" ? (
          <LoaderCircle className="size-5 animate-spin text-primary" />
        ) : (
          <Circle className="size-5 text-border" />
        )}
      </div>
      <div className="flex-1">
        <p
          className={cn(
            "text-sm font-semibold transition-all duration-500 ease-out",
            status === "active" && "text-thinking",
            status === "success" && "translate-x-0 text-foreground opacity-100",
            status === "pending" && "text-muted-foreground opacity-60"
          )}
        >
          {label}
        </p>
      </div>
    </div>
  )
}

function getPaymentIcon(id: string) {
  switch (id) {
    case "cards":
      return <CreditCard className="size-5" />
    case "upi":
      return <Smartphone className="size-5" />
    case "emi":
      return <Wallet className="size-5" />
    default:
      return <Landmark className="size-5" />
  }
}

function createPrototypeSelfieDataUri() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 480 640">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#0c4a37"/>
          <stop offset="100%" stop-color="#97d8b2"/>
        </linearGradient>
      </defs>
      <rect width="480" height="640" fill="url(#bg)"/>
      <circle cx="240" cy="220" r="92" fill="#f1f5f9" opacity="0.88"/>
      <path d="M136 496c12-96 71-144 104-144s92 48 104 144" fill="#f1f5f9" opacity="0.88"/>
      <circle cx="208" cy="206" r="10" fill="#003323"/>
      <circle cx="272" cy="206" r="10" fill="#003323"/>
      <path d="M202 248c21 18 55 18 76 0" fill="none" stroke="#003323" stroke-width="10" stroke-linecap="round"/>
    </svg>
  `

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

function stopStream(streamRef: React.MutableRefObject<MediaStream | null>) {
  if (!streamRef.current) {
    return
  }

  stopStreamRef(streamRef.current)
  streamRef.current = null
}

function stopStreamRef(stream: MediaStream) {
  for (const track of stream.getTracks()) {
    track.stop()
  }
}

export default App
