import { siteConfig } from "@/lib/config";
import { buttonClass } from "./button";
import { Dialog } from "./dialog";
import { Icon } from "./icons";
import { textLinkClass } from "./text-link";

// These need login and a database, so for now each one explains what it will
// do. Phase 7 makes them work.

/** WhatsApp and Call. */
export function ContactButtons({ messName }: { messName: string }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Dialog
        title="WhatsApp opens soon"
        triggerClassName={buttonClass()}
        trigger={
          <>
            <Icon name="message" />
            WhatsApp
          </>
        }
      >
        <p>
          This mess is made up for testing, so it has no number. Later, WhatsApp
          will open with this message ready to send:
        </p>
        <p className="mt-3 rounded-xl bg-wash p-4 text-ink">
          Hello, I found {messName} on {siteConfig.name}. I study at{" "}
          {siteConfig.college.shortName}. Can I try one meal before joining?
        </p>
      </Dialog>
      <Dialog
        title="Calls open soon"
        triggerClassName={buttonClass("secondary")}
        trigger={
          <>
            <Icon name="phone" />
            Call
          </>
        }
      >
        <p>
          This mess is made up for testing, so it has no number. Later, you will
          log in once and then call the mess from here.
        </p>
      </Dialog>
    </div>
  );
}

export function SaveButton() {
  return (
    <Dialog
      title="Saving opens soon"
      triggerClassName={`${buttonClass("secondary")} w-full`}
      trigger={
        <>
          <Icon name="save" />
          Save this mess
        </>
      }
    >
      <p>
        Soon you will be able to log in, save messes and compare them later.
      </p>
    </Dialog>
  );
}

export function PriceReport() {
  return (
    <Dialog
      title="Price reports open soon"
      triggerClassName={`${textLinkClass} cursor-pointer`}
      trigger="Price is different? Tell us"
    >
      <p>
        Soon you will be able to tell us the price you were asked to pay. When 2
        students report a different price, we hide the old one until we check
        it.
      </p>
    </Dialog>
  );
}
