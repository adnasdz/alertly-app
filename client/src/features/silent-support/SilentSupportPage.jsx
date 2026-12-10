import { useId } from "react";
import { SiteHeader } from "../../components/layout/SiteHeader";
import { SkipLink } from "../../components/layout/SkipLink";
import { CallPoliceFab } from "./CallPoliceFab";
import { EmergencyContactCard } from "./EmergencyContactCard";
import { ShareLocationCard } from "./ShareLocationCard";
import { SosBanner } from "./SosBanner";
import { SupportResourcesSection } from "./SupportResourcesSection";
import styles from "./SilentSupportPage.module.css";

export function SilentSupportPage({ showHeader = true }) {
  const titleId = useId();

  return (
    <>
      <SkipLink targetId="main" />

      <div className={styles.wrap}>
        {showHeader && <SiteHeader pageName="Silent Support" />}

        <main id="main" tabIndex={-1} className={styles.main}>
          <section className={styles.hero} aria-labelledby={titleId}>
            <h1 className={styles.title} id={titleId}>
              Silent Support<span className={styles.period}>.</span>
            </h1>
          </section>

          <SosBanner />

          <div className={styles.cards}>
            <EmergencyContactCard />
            <ShareLocationCard />
          </div>

          <SupportResourcesSection />
        </main>

        {/* Keeps the last resource clear of the floating call button on phones */}
        <div className={styles.spacer} aria-hidden="true" />
      </div>

      <CallPoliceFab />
    </>
  );
}

export default SilentSupportPage;
