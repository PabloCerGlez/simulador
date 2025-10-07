/**
 * Credits Search API Route
 *
 * POST /api/credits
 * Searches for mortgage credits based on user criteria
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateTotalPayment, calculateInterestAndFees, calculateMonthlyPayment } from '@/lib/calculations';
import type { SearchRequest, SearchResponse, CreditResult } from '@/types/mortgage';

/**
 * POST handler for credit search
 *
 * @param request - Next.js request object
 * @returns JSON response with matching credits
 */
export async function POST(request: NextRequest) {
  try {
    const body: SearchRequest = await request.json();
    const { propertyValue, downPayment, loanAmount, term, netIncome, state } = body;

    // Validate required fields
    if (!propertyValue || !downPayment || !loanAmount || !term || !netIncome || !state) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Convert term from years to months for calculations
    const termInMonths = term * 12;

    // Fetch all credits from database
    const allCredits = await prisma.mortgageCredit.findMany();

    // Filter credits based on user criteria
    const matchingCredits = allCredits.filter((credit) => {
      // Check loan amount range
      if (loanAmount < credit.minAmount || loanAmount > credit.maxAmount) {
        return false;
      }

      // Check term range (convert credit terms from months to years for comparison)
      const creditMinYears = credit.minTerm / 12;
      const creditMaxYears = credit.maxTerm / 12;
      if (term < creditMinYears || term > creditMaxYears) {
        return false;
      }

      // Check state availability
      const availableStates = JSON.parse(credit.availableStates);
      if (!availableStates.includes(state)) {
        return false;
      }

      // Check income requirement (monthly payment should not exceed 30% of net income)
      const monthlyPayment = calculateMonthlyPayment(loanAmount, termInMonths, credit.catWithoutVat);
      const maxAllowedPayment = netIncome * 0.3;
      if (monthlyPayment > maxAllowedPayment) {
        return false;
      }

      return true;
    });

    // Calculate personalized payments for each matching credit
    const results: CreditResult[] = matchingCredits.map((credit) => {
      const totalPayment = calculateTotalPayment(
        loanAmount,
        termInMonths,
        credit.catWithoutVat
      );
      const interestAndFees = calculateInterestAndFees(totalPayment, loanAmount);

      return {
        id: credit.id,
        bank: credit.bank,
        product: credit.product,
        totalPayment,
        interestAndFees,
        disbursementTime: credit.disbursementTime,
        catWithoutVat: credit.catWithoutVat,
        description: credit.description,
      };
    });

    // Prepare response
    const response: SearchResponse = {
      totalResults: results.length,
      credits: results,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error searching credits:', error);
    return NextResponse.json(
      { error: 'Internal server error while searching credits' },
      { status: 500 }
    );
  }
}
