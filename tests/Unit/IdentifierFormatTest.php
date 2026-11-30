<?php

namespace Tests\Unit;

use App\Models\Asset;
use App\Models\Ticket;
use PHPUnit\Framework\TestCase;

class IdentifierFormatTest extends TestCase
{
    public function test_asset_tags_are_zero_padded(): void
    {
        $this->assertSame('AST-00007', Asset::formatTag(7));
        $this->assertSame('AST-12345', Asset::formatTag(12345));
    }

    public function test_ticket_codes_are_zero_padded(): void
    {
        $this->assertSame('TKT-00042', Ticket::formatCode(42));
    }
}
