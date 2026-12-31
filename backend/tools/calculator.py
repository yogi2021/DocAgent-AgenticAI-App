
"""DocAgent - Safe Calculator Tool."""

import ast
import math
import operator


class CalculatorTool:
    """Perform safe mathematical calculations."""

    OPERATORS = {
        ast.Add: operator.add,
        ast.Sub: operator.sub,
        ast.Mult: operator.mul,
        ast.Div: operator.truediv,
        ast.FloorDiv: operator.floordiv,
        ast.Mod: operator.mod,
        ast.Pow: operator.pow,
        ast.USub: operator.neg,
        ast.UAdd: operator.pos,
    }

    def calculate(self, expression: str) -> float:
        """Safely evaluate a mathematical expression."""

        if not isinstance(expression, str):
            raise ValueError("Expression must be text.")

        expression = expression.strip()

        if not expression:
            raise ValueError("Expression cannot be empty.")

        if len(expression) > 200:
            raise ValueError("Expression is too long.")

        try:
            tree = ast.parse(expression, mode="eval")
            result = self._evaluate(tree.body)

            if isinstance(result, bool):
                raise ValueError("Invalid mathematical expression.")

            if not math.isfinite(result):
                raise ValueError("Result must be finite.")

            return result

        except (SyntaxError, ZeroDivisionError, OverflowError) as exc:
            raise ValueError(
                "Invalid mathematical expression."
            ) from exc

    def _evaluate(self, node):
        """Evaluate only permitted AST nodes."""

        if isinstance(node, ast.Constant):
            if type(node.value) in (int, float):
                return node.value

            raise ValueError("Only numbers are allowed.")

        if isinstance(node, ast.BinOp):
            operation = self.OPERATORS.get(type(node.op))

            if operation is None:
                raise ValueError("Unsupported operator.")

            left = self._evaluate(node.left)
            right = self._evaluate(node.right)

            if isinstance(node.op, ast.Pow) and abs(right) > 100:
                raise ValueError("Exponent is too large.")

            result = operation(left, right)

            if not math.isfinite(result):
                raise ValueError("Invalid calculation result.")

            if abs(result) > 1e100:
                raise ValueError("Result is too large.")

            return result

        if isinstance(node, ast.UnaryOp):
            operation = self.OPERATORS.get(type(node.op))

            if operation is None:
                raise ValueError("Unsupported operator.")

            return operation(self._evaluate(node.operand))

        raise ValueError("Unsupported mathematical expression.")
