#include <abstraction/ValueHolder.hpp>
#include <common/AlgorithmCategories.hpp>
#include <common/EvalHelper.h>
#include <ext/sstream>
#include <registry/Registry.h>
#include "alt.hpp"

std::string abstractValueToString(const std::shared_ptr<abstraction::Value>& val)
{
    std::shared_ptr<abstraction::OperationAbstraction> op = abstraction::Registry::getValuePrinterAbstraction(val->getDeclaredType());

    ext::ostringstream oss;
    op->attachInput(val, 0);
    op->attachInput(std::make_shared<abstraction::ValueHolder<ext::ostream&>>(oss, false), 1);
    if (!op->eval())
        throw std::logic_error("Could not convert value to string");
    return oss.str();
}

std::shared_ptr<abstraction::Value> evalAlgorithm(abstraction::TemporariesHolder& environment, const std::string& name, const ext::vector<std::string>& templateArgs, const ext::vector<std::shared_ptr<abstraction::Value>>& args)
{
    ext::vector<core::type_details> paramTypes;
    ext::vector<abstraction::TypeQualifiers::TypeQualifierSet> paramTypeQualifiers;

    for (const std::shared_ptr<abstraction::Value>& param : args) {
        paramTypes.push_back(param->getActualType());
        paramTypeQualifiers.push_back(param->getTypeQualifiers());
    }

    try {
        return abstraction::EvalHelper::evalAbstraction(environment, abstraction::Registry::getAlgorithmAbstraction(name, templateArgs, paramTypes, paramTypeQualifiers, abstraction::AlgorithmCategories::AlgorithmCategory::NONE), args);
    } catch (const std::exception& executionException) {
        std::throw_with_nested(std::runtime_error("Evaluation of algorithm " + name + " failed."));
    }
}
