import { faker } from '@faker-js/faker';

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutDataFactory {
  static valid(): CheckoutInfo {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postalCode: faker.location.zipCode(),
    };
  }

  static empty(): CheckoutInfo {
    return { firstName: '', lastName: '', postalCode: '' };
  }

  static withMissingFirstName(): CheckoutInfo {
    return { firstName: '', lastName: faker.person.lastName(), postalCode: faker.location.zipCode() };
  }

  static withMissingLastName(): CheckoutInfo {
    return { firstName: faker.person.firstName(), lastName: '', postalCode: faker.location.zipCode() };
  }

  static withMissingPostalCode(): CheckoutInfo {
    return { firstName: faker.person.firstName(), lastName: faker.person.lastName(), postalCode: '' };
  }
}
