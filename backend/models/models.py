from typing import List, Optional

from sqlalchemy import CHAR, Column, DECIMAL, Date, DateTime, Enum, ForeignKeyConstraint, Index, String, TIMESTAMP, text, ForeignKey
from sqlalchemy.dialects.mysql import BIGINT, INTEGER, TINYINT
from sqlalchemy.orm import Mapped, declarative_base, mapped_column, relationship
from sqlalchemy.orm.base import Mapped

Base = declarative_base()


class RestaurantTable(Base):
    __tablename__ = 'Restaurant_Table'
    __table_args__ = (
        Index('idx_table_status', 'status'),
        Index('table_no', 'table_no', unique=True)
    )

    table_id = mapped_column(INTEGER(10), primary_key=True)
    table_no = mapped_column(String(20), nullable=False)
    seats = mapped_column(TINYINT(3), nullable=False)
    status = mapped_column(Enum('available', 'occupied', 'reserved', 'maintenance'), nullable=False, server_default=text("'available'"))

    Table_Session: Mapped[List['TableSession']] = relationship('TableSession', uselist=True, back_populates='table')


class User(Base):
    __tablename__ = 'User'
    __table_args__ = (
        Index('email', 'email', unique=True),
    )

    user_id = mapped_column(CHAR(13), primary_key=True)
    name = mapped_column(String(255), nullable=False)
    user_type = mapped_column(Enum('customer', 'employee'), nullable=False, server_default=text("'customer'"))
    email = mapped_column(String(255))
    phone_no = mapped_column(String(20))
    created_at = mapped_column(TIMESTAMP, server_default=text('current_timestamp()'))
    updated_at = mapped_column(TIMESTAMP, server_default=text('current_timestamp() ON UPDATE current_timestamp()'))

    User_Credentials: Mapped[List['UserCredentials']] = relationship('UserCredentials', uselist=True, back_populates='user')
    Orders: Mapped[List['Orders']] = relationship('Orders', uselist=True, foreign_keys='[Orders.order_for_user_id]', back_populates='order_for_user')
    Orders_: Mapped[List['Orders']] = relationship('Orders', uselist=True, foreign_keys='[Orders.placed_by_user_id]', back_populates='placed_by_user')
    Cart_Items: Mapped[List['CartItems']] = relationship('CartItems', uselist=True, back_populates='customer_user')
    Payment: Mapped[List['Payment']] = relationship('Payment', uselist=True, back_populates='paid_by_user')


class Employee(User):
    __tablename__ = 'Employee'
    __table_args__ = (
        ForeignKeyConstraint(['hired_by'], ['Employee.user_id'], ondelete='SET NULL', onupdate='CASCADE', name='employee_ibfk_2'),
        ForeignKeyConstraint(['user_id'], ['User.user_id'], ondelete='CASCADE', onupdate='CASCADE', name='employee_ibfk_1'),
        Index('hired_by', 'hired_by')
    )

    user_id = mapped_column(CHAR(13), primary_key=True)
    NID = mapped_column(String(13), nullable=False)
    address = mapped_column(String(255), nullable=False)
    hire_date = mapped_column(DateTime, nullable=False)
    DOB = mapped_column(Date, nullable=False)
    status = mapped_column(Enum('active', 'inactive', 'terminated', 'on_leave'), nullable=False)
    employee_type = mapped_column(Enum('admin', 'manager', 'chef', 'waiter'))
    profile_pic_link = mapped_column(String(255))
    hired_by = mapped_column(CHAR(13))

    Menu_Items: Mapped[List['MenuItems']] = relationship('MenuItems', uselist=True, foreign_keys='[MenuItems.created_by]', back_populates='Employee_')
    Menu_Items_: Mapped[List['MenuItems']] = relationship('MenuItems', uselist=True, foreign_keys='[MenuItems.updated_by]', back_populates='Employee1')
    Orders: Mapped[List['Orders']] = relationship('Orders', uselist=True, foreign_keys='[Orders.approved_by]', back_populates='Employee_')
    Orders_: Mapped[List['Orders']] = relationship('Orders', uselist=True, foreign_keys='[Orders.chef_user_id]', back_populates='chef_user')

    # ────────────── self-referencing manager / subordinate links ────────────────
    #  manager → subordinates  (one-to-many)
    subordinates: Mapped[list["Employee"]] = relationship(
        "Employee",
        back_populates="manager",
        # manager.user_id  == subordinate.hired_by
        primaryjoin="Employee.user_id == foreign(Employee.hired_by)",
        foreign_keys="Employee.hired_by",          # ← only this FK counts
    )

    #  subordinate → manager  (many-to-one)
    manager: Mapped[Optional["Employee"]] = relationship(
        "Employee",
        back_populates="subordinates",
        # subordinate.hired_by  → manager.user_id
        primaryjoin="Employee.hired_by == remote(Employee.user_id)",
        foreign_keys="[Employee.hired_by]",        # same single FK
        remote_side="[Employee.user_id]",          # tells SA which side is “remote”
    )


class TableSession(Base):
    __tablename__ = 'Table_Session'
    __table_args__ = (
        ForeignKeyConstraint(['table_id'], ['Restaurant_Table.table_id'], ondelete='SET NULL', onupdate='CASCADE', name='table_session_ibfk_1'),
        Index('table_id', 'table_id')
    )

    session_id = mapped_column(BIGINT(20), primary_key=True)
    start_time = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp()'))
    table_id = mapped_column(INTEGER(10))
    end_time = mapped_column(TIMESTAMP)

    table: Mapped[Optional['RestaurantTable']] = relationship('RestaurantTable', back_populates='Table_Session')
    Orders: Mapped[List['Orders']] = relationship('Orders', uselist=True, back_populates='session')


# class UserCredentials(Base):
#     __tablename__ = 'User_Credentials'
#     __table_args__ = (
#         ForeignKeyConstraint(['user_id'], ['User.user_id'], ondelete='CASCADE', onupdate='CASCADE', name='user_credentials_ibfk_1'),
#         Index('user_id', 'user_id')
#     )

#     credential_id = mapped_column(INTEGER(10), primary_key=True)
#     user_id = mapped_column(CHAR(13), nullable=False)
#     auth_type = mapped_column(Enum('pass', 'oauth'), nullable=False)
#     created_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp()'))
#     updated_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp() ON UPDATE current_timestamp()'))
#     locked = mapped_column(TINYINT(1), server_default=text('0'))

#     user: Mapped['User'] = relationship('User', back_populates='User_Credentials')
#     Login_Records: Mapped[List['LoginRecords']] = relationship('LoginRecords', uselist=True, back_populates='credential')
class UserCredentials(Base):
    __tablename__ = 'User_Credentials'
    __table_args__ = (
        ForeignKeyConstraint(['user_id'], ['User.user_id'], ondelete='CASCADE', onupdate='CASCADE', name='user_credentials_ibfk_1'),
        Index('user_id', 'user_id')
    )

    credential_id = mapped_column(INTEGER(10), primary_key=True)
    user_id = mapped_column(CHAR(13), nullable=False)
    auth_type = mapped_column(Enum('pass', 'oauth'), nullable=False)
    created_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp()'))
    updated_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp() ON UPDATE current_timestamp()'))
    locked = mapped_column(TINYINT(1), server_default=text('0'))

    user: Mapped['User'] = relationship('User', back_populates='User_Credentials')
    Login_Records: Mapped[List['LoginRecords']] = relationship('LoginRecords', uselist=True, back_populates='credential')

    # Add polymorphic identity
    __mapper_args__ = {
        'polymorphic_identity': 'base',
        'polymorphic_on': auth_type
    }

class LoginRecords(Base):
    __tablename__ = 'Login_Records'
    __table_args__ = (
        ForeignKeyConstraint(['credential_id'], ['User_Credentials.credential_id'], onupdate='CASCADE', name='login_records_ibfk_1'),
        Index('credential_id', 'credential_id')
    )

    login_id = mapped_column(INTEGER(10), primary_key=True)
    credential_id = mapped_column(INTEGER(10), nullable=False)
    login_time = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp()'))
    ip_address = mapped_column(String(255), nullable=False)
    status = mapped_column(TINYINT(1), nullable=False, comment='(0 = failed, 1 = success)')

    credential: Mapped['UserCredentials'] = relationship('UserCredentials', back_populates='Login_Records')


class MenuItems(Base):
    __tablename__ = 'Menu_Items'
    __table_args__ = (
        ForeignKeyConstraint(['created_by'], ['Employee.user_id'], onupdate='CASCADE', name='menu_items_ibfk_1'),
        ForeignKeyConstraint(['updated_by'], ['Employee.user_id'], ondelete='SET NULL', onupdate='CASCADE', name='menu_items_ibfk_2'),
        Index('created_by', 'created_by'),
        Index('idx_category', 'category'),
        Index('updated_by', 'updated_by')
    )

    item_id = mapped_column(INTEGER(10), primary_key=True)
    item_name = mapped_column(String(255), nullable=False, server_default=text("'Unknown'"))
    price = mapped_column(DECIMAL(10, 2), nullable=False)
    created_by = mapped_column(CHAR(13), nullable=False)
    created_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp()'))
    updated_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp() ON UPDATE current_timestamp()'))
    description = mapped_column(String(255))
    category = mapped_column(String(100))
    item_image_link = mapped_column(String(255))
    updated_by = mapped_column(CHAR(13))

    Employee_: Mapped['Employee'] = relationship('Employee', foreign_keys=[created_by], back_populates='Menu_Items')
    Employee1: Mapped[Optional['Employee']] = relationship('Employee', foreign_keys=[updated_by], back_populates='Menu_Items_')
    Cart_Items: Mapped[List['CartItems']] = relationship('CartItems', uselist=True, back_populates='menu_item')
    Order_Items: Mapped[List['OrderItems']] = relationship('OrderItems', uselist=True, back_populates='menu_item')


class Orders(Base):
    __tablename__ = 'Orders'
    __table_args__ = (
        ForeignKeyConstraint(['approved_by'], ['Employee.user_id'], onupdate='CASCADE', name='orders_ibfk_4'),
        ForeignKeyConstraint(['chef_user_id'], ['Employee.user_id'], onupdate='CASCADE', name='orders_ibfk_3'),
        ForeignKeyConstraint(['order_for_user_id'], ['User.user_id'], onupdate='CASCADE', name='orders_ibfk_2'),
        ForeignKeyConstraint(['placed_by_user_id'], ['User.user_id'], onupdate='CASCADE', name='orders_ibfk_1'),
        ForeignKeyConstraint(['session_id'], ['Table_Session.session_id'], ondelete='SET NULL', onupdate='CASCADE', name='orders_ibfk_5'),
        Index('approved_by', 'approved_by'),
        Index('chef_user_id', 'chef_user_id'),
        Index('idx_created_at', 'created_at'),
        Index('idx_order_status', 'order_status'),
        Index('order_for_user_id', 'order_for_user_id'),
        Index('placed_by_user_id', 'placed_by_user_id'),
        Index('session_id', 'session_id')
    )

    order_id = mapped_column(BIGINT(20), primary_key=True)
    order_type = mapped_column(Enum('dine-in', 'takeaway', 'delivery'), nullable=False)
    order_status = mapped_column(Enum('pending', 'confirmed', 'preparing', 'served', 'cancelled', 'completed'), nullable=False, server_default=text("'pending'"))
    created_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp()'))
    updated_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp() ON UPDATE current_timestamp()'))
    placed_by_user_id = mapped_column(CHAR(13))
    order_for_user_id = mapped_column(CHAR(13))
    chef_user_id = mapped_column(CHAR(13))
    session_id = mapped_column(BIGINT(20))
    approved_by = mapped_column(CHAR(13))
    guest_name = mapped_column(String(255), nullable=True)

    Employee_: Mapped[Optional['Employee']] = relationship('Employee', foreign_keys=[approved_by], back_populates='Orders')
    chef_user: Mapped[Optional['Employee']] = relationship('Employee', foreign_keys=[chef_user_id], back_populates='Orders_')
    order_for_user: Mapped[Optional['User']] = relationship('User', foreign_keys=[order_for_user_id], back_populates='Orders')
    placed_by_user: Mapped[Optional['User']] = relationship('User', foreign_keys=[placed_by_user_id], back_populates='Orders_')
    session: Mapped[Optional['TableSession']] = relationship('TableSession', back_populates='Orders')
    Order_Items: Mapped[List['OrderItems']] = relationship('OrderItems', uselist=True, back_populates='order')
    Payment: Mapped[Optional['Payment']] = relationship('Payment', uselist=False, back_populates='order')


# class UserCredentialsOAuth(UserCredentials):
#     __tablename__ = 'User_Credentials_OAuth'
#     __table_args__ = (
#         ForeignKeyConstraint(['credential_id'], ['User_Credentials.credential_id'], ondelete='CASCADE', onupdate='CASCADE', name='user_credentials_oauth_ibfk_1'),
#         Index('credential_id', 'credential_id', 'oauth_provider'),
#         Index('oauth_email', 'oauth_email')
#     )

#     credential_id = mapped_column(INTEGER(10), primary_key=True)
#     oauth_provider = mapped_column(String(50))
#     oauth_email = mapped_column(String(255))

class UserCredentialsOAuth(UserCredentials):
    __tablename__ = 'User_Credentials_OAuth'
    __table_args__ = (
        ForeignKeyConstraint(['credential_id'], ['User_Credentials.credential_id'], ondelete='CASCADE', onupdate='CASCADE', name='user_credentials_oauth_ibfk_1'),
        Index('credential_id', 'credential_id', 'oauth_provider'),
        Index('oauth_email', 'oauth_email')
    )

    credential_id = mapped_column(INTEGER(10), ForeignKey('User_Credentials.credential_id'), primary_key=True)
    oauth_provider = mapped_column(String(50))
    oauth_email = mapped_column(String(255))

    __mapper_args__ = {
        'polymorphic_identity': 'oauth',
    }


# class UserCredentialsPassword(UserCredentials):
#     __tablename__ = 'User_Credentials_Password'
#     __table_args__ = (
#         ForeignKeyConstraint(['credential_id'], ['User_Credentials.credential_id'], ondelete='CASCADE', onupdate='CASCADE', name='user_credentials_password_ibfk_1'),
#     )

#     credential_id = mapped_column(INTEGER(10), primary_key=True)
#     pass_hash = mapped_column(String(255))

class UserCredentialsPassword(UserCredentials):
    __tablename__ = 'User_Credentials_Password'
    __table_args__ = (
        ForeignKeyConstraint(['credential_id'], ['User_Credentials.credential_id'], ondelete='CASCADE', onupdate='CASCADE', name='user_credentials_password_ibfk_1'),
    )

    credential_id = mapped_column(INTEGER(10), ForeignKey('User_Credentials.credential_id'), primary_key=True)
    pass_hash = mapped_column(String(255))

    __mapper_args__ = {
        'polymorphic_identity': 'pass',
    }

class CartItems(Base):
    __tablename__ = 'Cart_Items'
    __table_args__ = (
        ForeignKeyConstraint(['customer_user_id'], ['User.user_id'], ondelete='CASCADE', onupdate='CASCADE', name='cart_items_ibfk_2'),
        ForeignKeyConstraint(['menu_item_id'], ['Menu_Items.item_id'], ondelete='CASCADE', onupdate='CASCADE', name='cart_items_ibfk_1'),
        Index('menu_item_id', 'menu_item_id')
    )

    customer_user_id = mapped_column(CHAR(13), primary_key=True, nullable=False, comment='USER with type ‘customer’')
    menu_item_id = mapped_column(INTEGER(10), primary_key=True, nullable=False)
    quantity = mapped_column(TINYINT(3), server_default=text('1'))

    customer_user: Mapped['User'] = relationship('User', back_populates='Cart_Items')
    menu_item: Mapped['MenuItems'] = relationship('MenuItems', back_populates='Cart_Items')


class Delivery(Orders):
    __tablename__ = 'Delivery'
    __table_args__ = (
        ForeignKeyConstraint(['order_id'], ['Orders.order_id'], ondelete='CASCADE', onupdate='CASCADE', name='delivery_ibfk_1'),
    )

    order_id = mapped_column(BIGINT(20), primary_key=True)
    address = mapped_column(String(255), nullable=False)
    status = mapped_column(Enum('Pending', 'Out for Delivery', 'Delivered', 'Cancelled'), server_default=text("'Pending'"))
    delivery_time = mapped_column(TIMESTAMP)


class OrderItems(Base):
    __tablename__ = 'Order_Items'
    __table_args__ = (
        ForeignKeyConstraint(['menu_item_id'], ['Menu_Items.item_id'], ondelete='CASCADE', onupdate='CASCADE', name='order_items_ibfk_2'),
        ForeignKeyConstraint(['order_id'], ['Orders.order_id'], ondelete='CASCADE', onupdate='CASCADE', name='order_items_ibfk_1'),
        Index('menu_item_id', 'menu_item_id')
    )

    order_id = mapped_column(BIGINT(20), primary_key=True, nullable=False)
    menu_item_id = mapped_column(INTEGER(10), primary_key=True, nullable=False)
    quantity = mapped_column(TINYINT(3), nullable=False, server_default=text('1'))

    menu_item: Mapped['MenuItems'] = relationship('MenuItems', back_populates='Order_Items')
    order: Mapped['Orders'] = relationship('Orders', back_populates='Order_Items')


class Payment(Base):
    __tablename__ = 'Payment'
    __table_args__ = (
        ForeignKeyConstraint(['order_id'], ['Orders.order_id'], onupdate='CASCADE', name='payment_ibfk_1'),
        ForeignKeyConstraint(['paid_by_user_id'], ['User.user_id'], onupdate='CASCADE', name='payment_ibfk_2'),
        Index('idx_payment_status', 'payment_status'),
        Index('order_id', 'order_id', unique=True),
        Index('paid_by_user_id', 'paid_by_user_id')
    )

    payment_id = mapped_column(BIGINT(20), primary_key=True)
    order_id = mapped_column(BIGINT(20), nullable=False)
    payment_type = mapped_column(Enum('online', 'offline'), nullable=False)
    payment_method = mapped_column(Enum('cash', 'card', 'mobile'), nullable=False)
    amount = mapped_column(DECIMAL(10, 2), nullable=False)
    paid_by_user_id = mapped_column(CHAR(13), nullable=False)
    payment_status = mapped_column(Enum('pending', 'completed', 'refunded'), nullable=False)
    created_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp()'))
    updated_at = mapped_column(TIMESTAMP, nullable=False, server_default=text('current_timestamp() ON UPDATE current_timestamp()'))
    transaction = mapped_column(String(255))

    order: Mapped['Orders'] = relationship('Orders', back_populates='Payment')
    paid_by_user: Mapped['User'] = relationship('User', back_populates='Payment')

class RevokedTokens(Base):
    __tablename__ = 'revoked_tokens'
    __table_args__ = (
        ForeignKeyConstraint(['user_id'], ['User.user_id'], ondelete='CASCADE', onupdate='CASCADE'),
        Index('idx_revoked_tokens_jti', 'jti'),
        Index('idx_revoked_tokens_expires', 'expires_at'),
        Index('idx_revoked_tokens_user', 'user_id')
    )
    
    id = mapped_column(INTEGER, primary_key=True)
    jti = mapped_column(String(36), nullable=False, unique=True)
    user_id = mapped_column(CHAR(13), nullable=False)
    token_type = mapped_column(Enum('access', 'refresh'), nullable=False)
    revoked_at = mapped_column(TIMESTAMP, server_default=text('current_timestamp()'))
    expires_at = mapped_column(TIMESTAMP, nullable=False)
