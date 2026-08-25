package com.smartchurch.inventory.domain;
import jakarta.persistence.*;import java.time.Instant;
@Entity @Table(name="equipment") public class Equipment {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="asset_tag",nullable=false,unique=true,length=50) private String assetTag; @Column(nullable=false,length=150) private String name;
 @ManyToOne(optional=false,fetch=FetchType.LAZY) @JoinColumn(name="category_id") private Category category;
 @Column(length=100) private String manufacturer; @Column(length=100) private String model; @Column(name="serial_number",unique=true,length=100) private String serialNumber; @Column(length=120) private String location;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private EquipmentStatus status=EquipmentStatus.AVAILABLE;
 @Column(name="condition_notes",length=1000) private String conditionNotes; @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt; @Column(name="updated_at",nullable=false) private Instant updatedAt;
 public Equipment(){} @PrePersist void create(){createdAt=updatedAt=Instant.now();} @PreUpdate void update(){updatedAt=Instant.now();}
 public Long getId(){return id;} public String getAssetTag(){return assetTag;} public void setAssetTag(String v){assetTag=v;} public String getName(){return name;} public void setName(String v){name=v;} public Category getCategory(){return category;} public void setCategory(Category v){category=v;} public String getManufacturer(){return manufacturer;} public void setManufacturer(String v){manufacturer=v;} public String getModel(){return model;} public void setModel(String v){model=v;} public String getSerialNumber(){return serialNumber;} public void setSerialNumber(String v){serialNumber=v;} public String getLocation(){return location;} public void setLocation(String v){location=v;} public EquipmentStatus getStatus(){return status;} public void setStatus(EquipmentStatus v){status=v;} public String getConditionNotes(){return conditionNotes;} public void setConditionNotes(String v){conditionNotes=v;}
}
