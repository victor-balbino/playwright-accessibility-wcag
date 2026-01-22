import AxeBuilder from "@axe-core/playwright";
import { Page, expect } from "@playwright/test";
import { createHtmlReport } from "axe-html-reporter";
import fs from "fs";

type A11yOptions = {
  tags?: string[];
};

type AxeImpact = 'minor' | 'moderate' | 'serious' | 'critical';

const FAIL_IMPACTS: AxeImpact[] = ['serious', 'critical'];

export async function runAccessibilityCheck(
  page: Page,
  reportName = 'accessibility-report',
  options?: A11yOptions
) {
    const results = await new AxeBuilder({ page })
        .withTags(options?.tags ?? ["wcag2a", "wcag2aa"])
        .analyze();

    // Make sure report directory exists
    const reportDir = 'a11y-reports';
    if (!fs.existsSync(reportDir)) {
        fs.mkdirSync(reportDir, { recursive: true });
    }

    // Create HTML report
    createHtmlReport({
        results,
        options: {
            reportFileName: `${reportName}-${Date.now()}.html`,
            outputDir: reportDir,
        },
    });
    
    const failing = results.violations.filter(v =>
        FAIL_IMPACTS.includes(v.impact as AxeImpact)
    );

    const warnings = results.violations.filter(v =>
        !FAIL_IMPACTS.includes(v.impact as AxeImpact)
    );

    // Log warnings to the console but do not fail the test
    if (warnings.length > 0) {
        const warningMessage = formatviolations(warnings);
        console.warn(`Accessibility Warnings:\n${warningMessage}`);
    }

    // Fail the test if there are any violations with impact in FAIL_IMPACTS
    if (failing.length > 0) {
        const failingMessage = formatviolations(failing);
        console.warn(`Accessibility Failures:\n${failingMessage}`);
        expect(results.violations, failingMessage).toEqual([]);
    }
}

function formatviolations(violations: any[]) {
    return violations
    .map((violation, index) => {
        const selectors = violation.nodes
        .flatMap((node: any) => node.target)
        .join(', ');

        return `
${index + 1}) [${violation.impact?.toUpperCase()}] ${selectors}
Rule: ${violation.id}
Description: ${violation.description}
Help: ${violation.help}
Help URL: ${violation.helpUrl}
`;
    })
    .join('\n');
}