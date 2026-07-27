package com.finsight.common.domain;

public final class DomainEnums {
    private DomainEnums() {
    }

    public enum Role { USER, ADMIN }
    public enum UserStatus { ACTIVE, DISABLED }
    public enum MoneyFlow { INCOME, EXPENSE }
    public enum AccountType { CASH, SAVINGS, CURRENT, SALARY, WALLET, CREDIT }
    public enum Frequency { DAILY, WEEKLY, MONTHLY, YEARLY }
    public enum GoalStatus { ACTIVE, COMPLETED, ARCHIVED }
}
