/************************************************
 * @파일명 : AddressGroup.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 7. 28. 오전 10:15:54
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.3. Cha.Yoon.Hee 디자인 수정]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var what = "";

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        //util.Control.redraw(app, paCtlId);
        
        what = voInitValue["what"];
        
    } else {
        app.lookup("grpFltBtns").visible = false;
    }
    
    util.Submit.send(app, "subListGroup", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    
}

function checkIfDuplicateExists(arr) {
    //return new Set(arr).size !== arr.length
    return arr.some(function(item) {
        return arr.indexOf(item) !== arr.lastIndexOf(item);
    });
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd2SelectionChange(e) {
    var grd2 = e.control;
    
    var dmParam = app.lookup("dmParam");
    var dsGroup = app.lookup("dsGroup");
    var rowData = dsGroup.getRowData(grd2.getSelectedRowIndex());
    var groupEsntalNo = rowData.ADBK_GROUP_ESNTAL_NO;
    dmParam.setValue("ADBK_GROUP_ESNTAL_NO", groupEsntalNo);
    
    app.lookup("opt1").value = rowData.ADBK_GROUP_NM;
    
    var dsPerson = app.lookup("dsPerson");
    dsPerson.clear();
    
    util.Submit.send(app, "subListPerson", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
}

/*
 * "인원 추가" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
    var dmParam = app.lookup("dmParam");
    if (dmParam.getValue("ADBK_GROUP_ESNTAL_NO") == null || dmParam.getValue("ADBK_GROUP_ESNTAL_NO") == "") {
        util.Msg.alert(app, "그룹명을 선택해주시기 바랍니다.");
        return;
    }
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/14_address/AddressMulti", "주소록 복수 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            //var txa6 = app.lookup("txa6");
            //txa6.value = JSON.stringify(returnValue.getRowDataRanged());
            //console.log("datas", returnValue.getRowDataRanged());
            
            var dmParam = app.lookup("dmParam");
            var groupEsntalNo = dmParam.getValue("ADBK_GROUP_ESNTAL_NO");
            
            //console.log("groupEsntalNo", groupEsntalNo);
            
            var dsPerson = app.lookup("dsPerson");
            
            var data = dsPerson.getRowDataRanged();
            var arr = [];
            for (var i = 0; i < data.length; i++) {
                arr.push(data[i]["USER_ID"]);
            }
            
            var addedCount = 0;
            for (var i = 0; i < returnValue.getRowCount(); i++) {
                var rowData = returnValue.getRowData(i);
                var rowData2 = {
                    ADBK_GROUP_ESNTAL_NO: groupEsntalNo,
                    USER_NO: rowData["MEMBER_NO"],
                    USER_SE_CD_NM: rowData["MEMBER_TYPE"],
                    USER_NM_ENCPT: rowData["FLNM_ENCPT"],
                    USER_ID: rowData["USER_ID"],
                    USER_MBL_TELNO_ENCPT: rowData["MBL_TELNO_ENCPT"],
                    USER_EML_ADDR_ENCPT: rowData["EML_ADDR_ENCPT"]
                }
                
                if (arr.indexOf(rowData["USER_ID"]) == -1) {
                    dsPerson.insertRowData(0, false, rowData2);
                    addedCount++;
                } else {
                    dsPerson.updateRow(arr.indexOf(rowData["USER_ID"]) + addedCount, rowData2);
                }
            }
            //dsPerson.commit();
            
            util.Submit.send(app, "subSavePerson", function(pbSuccess) {
                if (pbSuccess) {
                    util.Msg.alert(app, "저장되었습니다.", null, function(){
                         
                        util.Submit.send(app, "subListPerson", function(pbSuccess) {
                            if (pbSuccess) {
                                app.lookup("dsPerson").commit();
                            }
                        });
                     });
                }
            });
        }
        
    }, {
        "orgCode": ""
    });
    
}

/*
 * "저장" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e) {
    var btn14 = e.control;
    
    util.Submit.send(app, "subSavePerson", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
                 util.Submit.send(app, "subListPerson", function(pbSuccess) {
                    if (pbSuccess) {
                        app.lookup("dsPerson").commit();
                    }
                });
            });
        }
    });
}

/*
 * "인원 추가" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    var grd1 = app.lookup("grd1");
    var idxArr = grd1.getCheckRowIndices();
    
    if (idxArr == null || idxArr.length == 0) {
        alert("인원을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsPerson = app.lookup("dsPerson");
    var dsPersonSelected = app.lookup("dsPersonSelected");
    
    dsPersonSelected.clear();
    
    for (var i=0; i < idxArr.length; i++) {
        
        var rowData = dsPerson.getRowData(idxArr[i]);
        var phoneNo = rowData["USER_MBL_TELNO_ENCPT"];
        phoneNo = util.Validator.phoneFormatter(phoneNo, 1);
        rowData["USER_MBL_TELNO_ENCPT"] = phoneNo;
        
        dsPersonSelected.addRowData(rowData);
    }
    
    app.getHost().returnValue = dsPersonSelected;  
    
    app.close();
}

/*
 * "그룹 추가" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(e) {
    var btnUpdate2 = e.control;
    
    var grd2 = app.lookup("grd2");
    var idxArr = grd2.getCheckRowIndices();
    
    if (idxArr == null || idxArr.length == 0) {
        util.Msg.alert(app, "그룹을 선택해주시기 바랍니다.");
        return;
    }
    
    //var groupArr = [];
    
    var dsGroup = app.lookup("dsGroup");
    var dsGroupSelected = app.lookup("dsGroupSelected");
    
    for (var i = 0; i < idxArr.length; i++) {
        //groupArr.push(Number(grd2.getCellValue(idxArr[i], 3)));
        dsGroupSelected.addRowData({
            ADBK_GROUP_ESNTAL_NO: dsGroup.getRowData(idxArr[i]).ADBK_GROUP_ESNTAL_NO
        });
    }
    
    //console.log("groupArr", groupArr);
    //console.log(dsGroupSelected.getRowDataRanged());
    
    var dsPersonSelected = app.lookup("dsPersonSelected");
    dsPersonSelected.clear();
    
    util.Submit.send(app, "subListGroupsPersons", function(pbSuccess) {
        if (pbSuccess) {
            
            app.getHost().returnValue = dsPersonSelected;
            
            app.close();
        }
    });
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e) {
    var btn8 = e.control;
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e) {
    var comBtnGrid1 = e.control;
    
    var dmParam = app.lookup("dmParam");
    if (dmParam.getValue("ADBK_GROUP_ESNTAL_NO") == null || dmParam.getValue("ADBK_GROUP_ESNTAL_NO") == "") {
        util.Msg.alert(app, "그룹명을 선택해주시기 바랍니다.");
        return;
    }
    
    var clx = "app/itgcms/sysmgmt/14_address/AddressMulti";
    if (what == "email") {
        clx = "app/itgcms/sysmgmt/14_address/AddressMultiEmail";
    } else if (what == "sms") {
        clx = "app/itgcms/sysmgmt/14_address/AddressMultiSMS";
    }
    
    util.Dialog.open(app, clx, "주소록 복수 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            //var txa6 = app.lookup("txa6");
            //txa6.value = JSON.stringify(returnValue.getRowDataRanged());
            //console.log("datas", returnValue.getRowDataRanged());
            
            var dmParam = app.lookup("dmParam");
            var groupEsntalNo = dmParam.getValue("ADBK_GROUP_ESNTAL_NO");
            
            //console.log("groupEsntalNo", groupEsntalNo);
            
            var dsPerson = app.lookup("dsPerson");
            
            var data = dsPerson.getRowDataRanged();
            var arr = [];
            for (var i = 0; i < data.length; i++) {
                arr.push(data[i]["USER_ID"]);
            }
            
            var addedCount = 0;
            for (var i = 0; i < returnValue.getRowCount(); i++) {
                var rowData = returnValue.getRowData(i);
                var rowData2 = {
                    ADBK_GROUP_ESNTAL_NO: groupEsntalNo,
                    USER_NO: rowData["MEMBER_NO"],
                    USER_SE_CD_NM: rowData["MEMBER_TYPE"],
                    USER_NM_ENCPT: rowData["FLNM_ENCPT"],
                    USER_ID: rowData["USER_ID"],
                    USER_MBL_TELNO_ENCPT: rowData["MBL_TELNO_ENCPT"],
                    USER_EML_ADDR_ENCPT: rowData["EML_ADDR_ENCPT"]
                }
                
                if (arr.indexOf(rowData["USER_ID"]) == -1) {
                    dsPerson.insertRowData(0, false, rowData2);
                    addedCount++;
                } else {
                    dsPerson.updateRow(arr.indexOf(rowData["USER_ID"]) + addedCount, rowData2);
                }
            }
            //dsPerson.commit();
            
            util.Submit.send(app, "subSavePerson", function(pbSuccess) {
                if (pbSuccess) {
                    util.Msg.alert(app, "저장되었습니다.", null, function(){
                        util.Submit.send(app, "subListPerson", function(pbSuccess) {
                            if (pbSuccess) {
                                app.lookup("dsPerson").commit();
                            }
                        });
                    });
                }
            });
        }
        
    }, {
        "orgCode": ""
    });
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e) {
    var comBtnGrid1 = e.control;
    
    var grd1 = app.lookup("grd1");
    var idxArr = grd1.getCheckRowIndices();
    
    if (idxArr == null || idxArr.length == 0) {
        util.Msg.alert(app, "삭제할 인원을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsPerson = app.lookup("dsPerson");
    var dsPersonDeleted = app.lookup("dsPersonDeleted");
    
    dsPersonDeleted.clear();
    
    for (var i = 0; i < idxArr.length; i++) {
        dsPersonDeleted.addRowData(dsPerson.getRowData(idxArr[i]));
    }
    
    util.Submit.send(app, "subDeletePerson", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "삭제되었습니다.", null, function(){
                 
                dsPerson.clear();
                dsPerson.commit();
                
                util.Submit.send(app, "subListPerson", function(pbSuccess) {
                    if (pbSuccess) {
                        dsPerson.commit();
                    }
                });
             });
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid2BeforeDelete(e) {
    var comBtnGrid2 = e.control;
    
    e.preventDefault();
    
    var grd2 = app.lookup("grd2");
    var idxArr = grd2.getCheckRowIndices();
    
    if (idxArr == null || idxArr.length == 0) {
        util.Msg.alert(app, "삭제할 그룹을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsGroup = app.lookup("dsGroup");
    var dsGroupDeleted = app.lookup("dsGroupDeleted");
    
    dsGroupDeleted.clear();
    
    for (var i = 0; i < idxArr.length; i++) {
        dsGroupDeleted.addRowData(dsGroup.getRowData(idxArr[i]));
    }
    
    util.Submit.send(app, "subDeleteGroup", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "삭제되었습니다.", null, function(){
             
                util.Submit.send(app, "subListGroup", function(pbSuccess) {
                    if (pbSuccess) {
                        
                    }
                });
            });
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid2Save(e) {
    var comBtnGrid2 = e.control;
    
    var dsGroup = app.lookup("dsGroup");
    //console.log("dsGroup", dsGroup.getRowDataRanged());
    
    var data = dsGroup.getRowDataRanged();
    var arr = [];
    for (var i = 0; i < data.length; i++) {
        if (data[i]["ADBK_GROUP_NM"] == null || data[i]["ADBK_GROUP_NM"].trim() == "") {
            util.Msg.alert(app, "그룹명을 입력해주시기 바랍니다.");
            return;
        }
        arr.push(data[i]["ADBK_GROUP_NM"]);
    }
    
    //console.log("arr", arr);
    //console.log(checkIfDuplicateExists(arr));
    //console.log("findDuplicates", findDuplicates(arr));
    
    //if (findDuplicates(arr).length > 0) {
    if (checkIfDuplicateExists(arr)) {
        util.Msg.alert(app, "그룹명이 중복됩니다.");
        return;
    }
    
    util.Submit.send(app, "subSaveGroup", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
             
                util.Submit.send(app, "subListGroup", function(pbSuccess) {
                    if (pbSuccess) {
                        
                    }
                });
            });
        }
    });
}

/*
 * "엑셀 업로드" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var dmParam = app.lookup("dmParam");
    if (dmParam.getValue("ADBK_GROUP_ESNTAL_NO") == null || dmParam.getValue("ADBK_GROUP_ESNTAL_NO") == "") {
        util.Msg.alert(app, "그룹명을 선택해주시기 바랍니다.");
        return;
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/address_group/AddressExcelUpload", "그룹 주소록 엑셀 업로드", 740, 560, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            //var txa6 = app.lookup("txa6");
            //txa6.value = JSON.stringify(returnValue.getRowDataRanged());
            //console.log("datas", returnValue.getRowDataRanged());
            
            var dmParam = app.lookup("dmParam");
            var groupEsntalNo = dmParam.getValue("ADBK_GROUP_ESNTAL_NO");
            
            //console.log("groupEsntalNo", groupEsntalNo);
            
            var dsPerson = app.lookup("dsPerson");
            
            var data = dsPerson.getRowDataRanged();
            var arr = [];
            for (var i = 0; i < data.length; i++) {
                arr.push(data[i]["USER_ID"]);
            }
            
            var addedCount = 0;
            for (var i = 0; i < returnValue.getRowCount(); i++) {
                var rowData = returnValue.getRowData(i);
                var rowData2 = {
                    ADBK_GROUP_ESNTAL_NO: groupEsntalNo,
                    USER_NO: rowData["MEMBER_NO"],
                    USER_SE_CD_NM: rowData["사용자구분"],
                    USER_NM_ENCPT: rowData["성명"],
                    USER_ID: rowData["USER_ID"],
                    USER_MBL_TELNO_ENCPT: rowData["휴대전화번호"],
                    USER_EML_ADDR_ENCPT: rowData["이메일주소"]
                }
                
                if (arr.indexOf(rowData["USER_ID"]) == -1) {
                    dsPerson.insertRowData(0, false, rowData2);
                    addedCount++;
                } else {
                    dsPerson.updateRow(arr.indexOf(rowData["USER_ID"]) + addedCount, rowData2);
                }
            }
            //dsPerson.commit();
            
            util.Submit.send(app, "subSavePerson", function(pbSuccess) {
                if (pbSuccess) {
                    util.Msg.alert(app, "저장되었습니다.", null, function(){
                         util.Submit.send(app, "subListPerson", function(pbSuccess) {
                                if (pbSuccess) {
                                    app.lookup("dsPerson").commit();
                                }
                            });
                     });
                }
            });
            
        }
    }, {"orgCode" : ""});
    
}
