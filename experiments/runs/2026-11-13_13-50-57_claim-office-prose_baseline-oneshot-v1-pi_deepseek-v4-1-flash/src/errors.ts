/** Error hierarchy for rejected scenarios. */

export class ClaimOfficeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class UnknownItemTypeError extends ClaimOfficeError {
  constructor(type: string) {
    super(`unknown item type: ${type}`);
  }
}

export class ClaimRejectedError extends ClaimOfficeError {}

export class InvalidScenarioError extends ClaimOfficeError {}
