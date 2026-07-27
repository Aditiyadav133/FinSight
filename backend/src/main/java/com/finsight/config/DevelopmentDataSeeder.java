package com.finsight.config;

import com.finsight.account.Account;
import com.finsight.account.AccountRepository;
import com.finsight.budget.Budget;
import com.finsight.budget.BudgetRepository;
import com.finsight.category.Category;
import com.finsight.category.CategoryRepository;
import com.finsight.common.domain.DomainEnums.AccountType;
import com.finsight.common.domain.DomainEnums.Frequency;
import com.finsight.common.domain.DomainEnums.GoalStatus;
import com.finsight.common.domain.DomainEnums.MoneyFlow;
import com.finsight.common.domain.DomainEnums.Role;
import com.finsight.common.domain.DomainEnums.UserStatus;
import com.finsight.recurring.RecurringTransaction;
import com.finsight.recurring.RecurringTransactionRepository;
import com.finsight.savingsgoal.SavingsGoal;
import com.finsight.savingsgoal.SavingsGoalRepository;
import com.finsight.transaction.FinancialTransaction;
import com.finsight.transaction.TransactionRepository;
import com.finsight.user.AppUser;
import com.finsight.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Component
@Profile("dev")
@RequiredArgsConstructor
public class DevelopmentDataSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final RecurringTransactionRepository recurringRepository;
    private final SavingsGoalRepository goalRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByEmailIgnoreCase("developer@finsight.test")) {
            return;
        }

        AppUser developer = user(
            "Arjun Mehta", "developer@finsight.test", "LocalUser@123", Role.USER
        );
        user(
            "FinSight Admin", "admin@finsight.test", "LocalAdmin@123", Role.ADMIN
        );

        Account salary = account(developer, "HDFC Salary", AccountType.SALARY, "85000");
        Account cash = account(developer, "Daily Cash", AccountType.CASH, "6500");
        Account wallet = account(developer, "UPI Wallet", AccountType.WALLET, "4800");

        Category salaryCategory = category("Salary");
        Category freelance = category("Freelance");
        Category food = category("Food & Dining");
        Category transport = category("Transport");
        Category shopping = category("Shopping");
        Category utilities = category("Utilities");
        Category health = category("Health");
        Category education = category("Education");

        LocalDate today = LocalDate.now();
        List<SeedTransaction> seed = List.of(
            new SeedTransaction(MoneyFlow.INCOME, "78000", today.withDayOfMonth(1), "Monthly salary", "Prism Labs", salary, salaryCategory),
            new SeedTransaction(MoneyFlow.EXPENSE, "3200", today.minusDays(1), "Groceries and staples", "BigBasket", salary, food),
            new SeedTransaction(MoneyFlow.EXPENSE, "850", today.minusDays(2), "Fuel refill", "Indian Oil", salary, transport),
            new SeedTransaction(MoneyFlow.EXPENSE, "1299", today.minusDays(3), "Broadband bill", "Airtel", salary, utilities),
            new SeedTransaction(MoneyFlow.EXPENSE, "680", today.minusDays(4), "Team dinner", "Social", wallet, food),
            new SeedTransaction(MoneyFlow.EXPENSE, "2499", today.minusDays(6), "Running shoes", "Myntra", salary, shopping),
            new SeedTransaction(MoneyFlow.INCOME, "12500", today.minusDays(8), "Freelance dashboard", "Northstar Studio", salary, freelance),
            new SeedTransaction(MoneyFlow.EXPENSE, "1200", today.minusDays(9), "Online course", "Udemy", salary, education),
            new SeedTransaction(MoneyFlow.EXPENSE, "450", today.minusDays(10), "Auto and metro", "Transit", cash, transport),
            new SeedTransaction(MoneyFlow.EXPENSE, "900", today.minusDays(12), "Dental consultation", "Clove", salary, health),
            new SeedTransaction(MoneyFlow.INCOME, "76000", today.minusMonths(1).withDayOfMonth(1), "Monthly salary", "Prism Labs", salary, salaryCategory),
            new SeedTransaction(MoneyFlow.EXPENSE, "7200", today.minusMonths(1).withDayOfMonth(9), "Monthly groceries", "DMart", salary, food),
            new SeedTransaction(MoneyFlow.EXPENSE, "2400", today.minusMonths(1).withDayOfMonth(13), "Commute", "Transit", salary, transport),
            new SeedTransaction(MoneyFlow.EXPENSE, "5400", today.minusMonths(1).withDayOfMonth(18), "Clothing", "Westside", salary, shopping),
            new SeedTransaction(MoneyFlow.INCOME, "76000", today.minusMonths(2).withDayOfMonth(1), "Monthly salary", "Prism Labs", salary, salaryCategory),
            new SeedTransaction(MoneyFlow.EXPENSE, "8100", today.minusMonths(2).withDayOfMonth(8), "Food and groceries", "Multiple", salary, food),
            new SeedTransaction(MoneyFlow.EXPENSE, "2100", today.minusMonths(2).withDayOfMonth(16), "Commute", "Transit", salary, transport)
        );
        seed.forEach(item -> add(developer, item));

        YearMonth current = YearMonth.now();
        budget(developer, food, current, "12000");
        budget(developer, transport, current, "5000");
        budget(developer, shopping, current, "6000");
        budget(developer, utilities, current, "3500");

        SavingsGoal laptop = new SavingsGoal();
        laptop.setName("MacBook upgrade");
        laptop.setTargetAmount(new BigDecimal("120000"));
        laptop.setCurrentAmount(new BigDecimal("46000"));
        laptop.setTargetDate(today.plusMonths(8));
        laptop.setStatus(GoalStatus.ACTIVE);
        laptop.setUser(developer);
        goalRepository.save(laptop);

        SavingsGoal emergency = new SavingsGoal();
        emergency.setName("Emergency fund");
        emergency.setTargetAmount(new BigDecimal("250000"));
        emergency.setCurrentAmount(new BigDecimal("137500"));
        emergency.setTargetDate(today.plusYears(1));
        emergency.setStatus(GoalStatus.ACTIVE);
        emergency.setUser(developer);
        goalRepository.save(emergency);

        RecurringTransaction broadband = new RecurringTransaction();
        broadband.setType(MoneyFlow.EXPENSE);
        broadband.setAmount(new BigDecimal("1299"));
        broadband.setDescription("Airtel broadband");
        broadband.setAccount(salary);
        broadband.setCategory(utilities);
        broadband.setFrequency(Frequency.MONTHLY);
        broadband.setStartDate(today.withDayOfMonth(5));
        broadband.setNextExecutionDate(today.plusMonths(1).withDayOfMonth(5));
        broadband.setActive(true);
        broadband.setUser(developer);
        recurringRepository.save(broadband);
    }

    private AppUser user(String name, String email, String password, Role role) {
        AppUser user = new AppUser();
        user.setFullName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setStatus(UserStatus.ACTIVE);
        user.setPreferredCurrency("INR");
        return userRepository.save(user);
    }

    private Account account(AppUser user, String name, AccountType type, String opening) {
        Account account = new Account();
        account.setName(name);
        account.setType(type);
        account.setOpeningBalance(new BigDecimal(opening));
        account.setCurrentBalance(new BigDecimal(opening));
        account.setCurrency("INR");
        account.setActive(true);
        account.setUser(user);
        return accountRepository.save(account);
    }

    private Category category(String name) {
        return categoryRepository.findFirstByNameAndSystemCategoryTrue(name)
            .orElseThrow();
    }

    private void add(AppUser user, SeedTransaction seed) {
        FinancialTransaction transaction = new FinancialTransaction();
        transaction.setType(seed.type());
        transaction.setAmount(new BigDecimal(seed.amount()));
        transaction.setTransactionDate(seed.date());
        transaction.setDescription(seed.description());
        transaction.setMerchant(seed.merchant());
        transaction.setAccount(seed.account());
        transaction.setCategory(seed.category());
        transaction.setUser(user);
        transactionRepository.save(transaction);
        seed.account().setCurrentBalance(
            seed.type() == MoneyFlow.INCOME
                ? seed.account().getCurrentBalance().add(transaction.getAmount())
                : seed.account().getCurrentBalance().subtract(transaction.getAmount())
        );
        accountRepository.save(seed.account());
    }

    private void budget(AppUser user, Category category, YearMonth period, String limit) {
        Budget budget = new Budget();
        budget.setMonth(period.getMonthValue());
        budget.setYear(period.getYear());
        budget.setLimitAmount(new BigDecimal(limit));
        budget.setCategory(category);
        budget.setUser(user);
        budgetRepository.save(budget);
    }

    private record SeedTransaction(
        MoneyFlow type,
        String amount,
        LocalDate date,
        String description,
        String merchant,
        Account account,
        Category category
    ) {
    }
}
