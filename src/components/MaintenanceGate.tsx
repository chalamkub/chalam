"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { Wrench } from "lucide-react"

import { useAuth } from "@/context/auth-context"
import { useSettings } from "@/context/settings-context"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// หน้าที่ต้องเข้าได้ปกติเสมอ ไม่ว่าจะเปิดโหมดปิดปรับปรุงอยู่หรือไม่
// (ต้องเปิดให้ทุกคนล็อกอินได้ปกติ ระบบจะเช็คสิทธิ์แอดมิน "หลัง" ล็อกอินแทน)
const ALWAYS_ALLOWED_PREFIXES = ["/signin", "/signup", "/admin"]

export function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const { settings, loading: settingsLoading } = useSettings()
  const { isAdmin, isAuthenticated, status, signOut } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  const authLoading = status === "loading"
  const isAllowedPath = ALWAYS_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  // ระหว่างที่ยังเช็คสถานะ (ตั้งค่า/ล็อกอิน) อยู่ ยังไม่ต้องขึ้นป้าย กันกะพริบ
  const shouldBlock =
    !settingsLoading &&
    !authLoading &&
    settings?.site.maintenance === true &&
    !isAdmin &&
    !isAllowedPath

  return (
    <>
      {children}
      <Dialog
        open={shouldBlock}
        onOpenChange={() => {}}
        disablePointerDismissal
      >
        <DialogContent showCloseButton={false} className="text-center sm:max-w-sm">
          <DialogHeader className="items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted">
              <Wrench className="size-6" />
            </div>
            <DialogTitle>ปิดปรับปรุงชั่วคราว</DialogTitle>
            <DialogDescription>
              {settings?.site.name ?? "ร้านค้า"} กำลังปิดปรับปรุงเพื่อบำรุงรักษาระบบ
              ขออภัยในความไม่สะดวก กรุณากลับมาใหม่อีกครั้งในภายหลัง
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center">
            {isAuthenticated ? (
              <Button variant="outline" onClick={() => signOut()}>
                ออกจากระบบ
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => router.push("/signup")}>
                  สมัครสมาชิก
                </Button>
                <Button onClick={() => router.push("/signin")}>
                  เข้าสู่ระบบ
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
