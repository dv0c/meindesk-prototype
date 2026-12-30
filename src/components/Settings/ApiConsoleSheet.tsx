"use client"

import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Database } from "lucide-react"
import { ApiPlayground } from "./ApiPlayground"

export function ApiConsoleSheet({ siteId }: { siteId: string }) {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="sm">
                    <Database className="w-4 h-4 mr-2" />
                    API Console
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:w-[min(900px,95vw)] sm:max-w-none overflow-y-auto">
                <SheetHeader className="mb-6">
                    <SheetTitle>API Console</SheetTitle>
                    <SheetDescription>
                        Interact with your headless content API directly.
                    </SheetDescription>
                </SheetHeader>
                <ApiPlayground key={"playground-"+siteId} siteId={siteId} allowWrites preferV2 hideHeader={true} className="border-0 shadow-none p-0 mx-4 mb-4" />
            </SheetContent>
        </Sheet>
    )
}
