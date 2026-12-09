const noTableStateSkips = {
  securityGuide: {
    skipRuleTree: true,
    skipRules: true,
    skipValueDefinitions: true,
  },
  profile: {
    skipRuleTree: true,
    skipRules: true,
  },
  tailoring: {
    skipRuleTree: true,
    skipRules: true,
  },
};

const skipProfiles = ({
  tailoring,
  securityGuideId,
  profileId,
  tableState,
}) => {
  const { selectedRulesOnly, ['open-items']: openItems } =
    tableState?.tableState || {};
  const hasNoOpenItems = (openItems || []).length === 0;
  const selectedRulesOnlyEnabled =
    selectedRulesOnly !== undefined && selectedRulesOnly;
  const selectedRulesOnlyDisabled =
    selectedRulesOnly !== undefined && !selectedRulesOnly;

  return {
    'policy-details': {
      rows: {
        securityGuide: {
          skipRuleTree: true,
          skipRules: true,
          skipValueDefinitions: hasNoOpenItems,
        },
        profile: {
          skipRules: true,
          skipRuleTree: true,
        },
        tailoring: {
          skipRules: !tailoring,
          skipRuleTree: true,
        },
      },
      tree: {
        securityGuide: {
          skipRuleTree: true,
          skipRules: true,
          skipValueDefinitions: hasNoOpenItems,
        },
        profile: {
          skipRules: true,
          skipRuleTree: true,
        },
        tailoring: {
          skipRules: !tailoring || hasNoOpenItems,
          skipRuleTree: !tailoring,
        },
      },
    },
    'edit-policy': {
      rows: {
        securityGuide: {
          skipRuleTree: true,
          skipRules: selectedRulesOnlyEnabled,
          skipValueDefinitions: hasNoOpenItems,
        },
        profile: {
          skipRules: !profileId || selectedRulesOnlyDisabled,
          skipRuleTree: true,
        },
        tailoring: {
          skipRules: !tailoring || selectedRulesOnlyDisabled,
          skipRuleTree: true,
        },
      },
      tree: {
        securityGuide: {
          skipRuleTree: !securityGuideId,
          skipRules: !securityGuideId || hasNoOpenItems,
          skipValueDefinitions: hasNoOpenItems,
        },
        profile: {
          skipRules: !profileId || selectedRulesOnlyDisabled || hasNoOpenItems,
          skipRuleTree: !profileId || selectedRulesOnlyDisabled,
        },
        tailoring: {
          skipRules: !tailoring || selectedRulesOnlyDisabled || hasNoOpenItems,
          skipRuleTree: !tailoring || selectedRulesOnlyDisabled,
        },
      },
    },
    'create-policy': {
      rows: {
        securityGuide: {
          skipRuleTree: !securityGuideId,
          skipRules: !securityGuideId || selectedRulesOnlyEnabled,
          skipValueDefinitions: hasNoOpenItems,
        },
        profile: {
          skipRules: !profileId || selectedRulesOnlyDisabled,
          skipRuleTree: true,
        },
        tailoring: {
          skipRules: true,
          skipRuleTree: true,
        },
      },
      tree: {
        securityGuide: {
          skipRuleTree: !securityGuideId,
          skipRules: !securityGuideId || hasNoOpenItems,
          skipValueDefinitions: hasNoOpenItems,
        },
        profile: {
          skipRules: !profileId || selectedRulesOnlyDisabled || hasNoOpenItems,
          skipRuleTree: !profileId || selectedRulesOnlyDisabled,
        },
        tailoring: {
          skipRules: true,
          skipRuleTree: true,
        },
      },
    },
    'policy-default-rules': {
      rows: {
        securityGuide: {
          skipRuleTree: true,
          skipRules: true,
          skipValueDefinitions: true,
        },
        profile: {
          skipRules: !profileId,
          skipRuleTree: true,
        },
        tailoring: {
          skipRules: true,
          skipRuleTree: true,
        },
      },
      tree: {
        securityGuide: {
          skipRuleTree: true,
          skipRules: true,
          skipValueDefinitions: true,
        },
        profile: {
          skipRules: !profileId || hasNoOpenItems,
          skipRuleTree: !profileId,
        },
        tailoring: {
          skipRules: true,
          skipRuleTree: true,
        },
      },
    },
  };
};

export const skips = ({
  skipProfile,
  policy,
  tailoring,
  securityGuideId,
  profileId,
  tableState,
}) => {
  const view = tableState?.tableState?.tableView === 'tree' ? 'tree' : 'rows';

  return !tableState && !skipProfile
    ? noTableStateSkips
    : skipProfiles({
        policy,
        tailoring,
        securityGuideId,
        profileId,
        tableState,
      })?.[skipProfile]?.[view];
};

export default skips;
