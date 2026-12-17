import { ConfiguratorTrigger, DesignConfigurator } from '@montymi/designkit/configurator';
import '@montymi/designkit/configurator/styles.css';
import { useWebsiteDesign } from '@/designkit/context';
import baseline from '@/designkit/tokens.json';

export function WebsiteConfigurator() {
  const design = useWebsiteDesign();
  return (
    <>
      <ConfiguratorTrigger onClick={() => design.setOpen(true)}>
        Customize website
      </ConfiguratorTrigger>
      <DesignConfigurator
        tokens={design.tokens}
        onChange={design.setTokens}
        baseline={baseline}
        mode={design.mode}
        onModeChange={design.setMode}
        open={design.open}
        onOpenChange={design.setOpen}
        preview={false}
        title="Shape this website."
        description="Colors, type, spacing, and corners update across the website. Your design stays in this browser. Import or export JSON to use it elsewhere; reset to return to the website’s original design."
        onReset={design.reset}
      />
    </>
  );
}
