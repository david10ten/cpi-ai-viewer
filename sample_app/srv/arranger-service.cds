service ArrangerSampleService @(path: '/odata/v4/arranger') {
  type SettingsInput {
    processDirection   : String;
    levelPacking       : String;
    receiverPlacement  : String;
    exsubAlignment     : String;
    snake              : Boolean;
    stepsPerRow        : Integer;
    snakeStyle         : String;
    fitText            : Boolean;
    uniformWidth       : Boolean;
    maxLines           : Integer;
    stepGap            : Integer;
    branchGap          : Integer;
  }

  function getDefaultSettings() returns SettingsInput;

  action showPreview(
    fileName  : String,
    zipBase64 : LargeString,
    settings  : SettingsInput,
    view      : String
  ) returns {
    fileName            : String;
    view                : String;
    iflowCount          : Integer;
    preservedFilesCount : Integer;
    processCount        : Integer;
    stepCount           : Integer;
    namedBranchesCount  : Integer;
    svg                 : LargeString;
    warningsJson        : LargeString;
    iflowsJson          : LargeString;
  };

  action autoArrangeZip(
    fileName  : String,
    zipBase64 : LargeString,
    settings  : SettingsInput
  ) returns {
    fileName            : String;
    arrangedZipName     : String;
    zipBase64           : LargeString;
    iflowCount          : Integer;
    preservedFilesCount : Integer;
    processCount        : Integer;
    stepCount           : Integer;
    namedBranchesCount  : Integer;
    warningsJson        : LargeString;
    iflowsJson          : LargeString;
  };
}
