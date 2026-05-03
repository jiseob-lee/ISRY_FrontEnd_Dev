/************************************************
 * @파일명 : eduMngDetail.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 6. 23. 오후 5:47:21
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var CUtype = "READ";              //  경로 변수
//=================================================================================
// [Function]
//================================================================================= 


//=================================================================================
// [Control Event Function]
//=================================================================================

///*
// * 데이터셋에서 insert 이벤트 발생 시 호출.
// * row가 추가되는 경우 발생하는 이벤트. 발생 메소드 : addRow, addRowData, insertRow, insertRowData
// */
//function onDsCyberDscsnChcListInsert(e){
//    var dsCyberDscsnChcList = e.control;
//    
//    app.lookup("opt5").value = dsCyberDscsnChcList.getRowCount();
//}
//
///*
// * 데이터셋에서 insert 이벤트 발생 시 호출.
// * row가 추가되는 경우 발생하는 이벤트. 발생 메소드 : addRow, addRowData, insertRow, insertRowData
// */
//function onDsMblaDscsnChcListInsert(e){
//    var dsMblaDscsnChcList = e.control;
//    
//    app.lookup("opt8").value = dsMblaDscsnChcList.getRowCount();
//}

///*
// * 그리드에서 row-check 이벤트 발생 시 호출.
// * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
// * 사이버상담 교육인원
// */
//function onGrd2RowCheck(e){
//    var grd2 = e.control;
//    
//    var vnRowIdx = e.rowIndex;
//    var oDsList = app.lookup("dsCyberAtndList");
//    
//    console.log("vnRowIdx111::::: " + vnRowIdx);
//    
//    grd2.setCheckRowIndex(vnRowIdx, true);
//    
//    console.log("vnRowIdx222::::: " + vnRowIdx);
//    
//    oDsList.setValue(vnRowIdx, "CHK", "true");
//    
//}
//
///*
// * 그리드에서 row-uncheck 이벤트 발생 시 호출.
// * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
// * 사이버상담 교육인원
// */
//function onGrd2RowUncheck(e){
//    var grd2 = e.control;
//    
//    var vnRowIdx = e.rowIndex;
//    var oDsList = app.lookup("dsCyberAtndList");
//    
//    console.log("vnRowIdx333::::: " + vnRowIdx);
//        
//    oDsList.setValue(vnRowIdx, "CHK", "false");   
//    
//}

///*
// * 그리드에서 row-check 이벤트 발생 시 호출.
// * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
// * 모바일상담 교육인원
// */
//function onGrd4RowCheck(e){
//    var grd4 = e.control;
//    
//    var vnRowIdx = e.rowIndex;
//    var oDsList = app.lookup("dsMblaAtndList");
//    
//    grd4.setCheckRowIndex(vnRowIdx, true);
//    
//    oDsList.setValue(vnRowIdx, "CHK", "true");
//    
//}
//
///*
// * 그리드에서 row-uncheck 이벤트 발생 시 호출.
// * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
// * 모바일상담 교육인원
// */
//function onGrd4RowUncheck(e){
//    var grd4 = e.control;
//    
//    var vnRowIdx = e.rowIndex;
//    var oDsList = app.lookup("dsMblaAtndList");
//        
//    oDsList.setValue(vnRowIdx, "CHK", "false"); 
//    
//}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoadInsert(/* cpr.events.CEvent */ e){
    
    console.log("교육관리 시작 0000 :::::::::::::::");
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
            util.Submit.send(app, "subCreateEduList", function(pbSuccess){
                
            });
            
//            // 조회 서브미션 호출
//            util.Submit.send(app, "subCyberDscsnList", function(pbSuccess){
//                if(pbSuccess){
//                    // 조회 서브미션 호출
//                    util.Submit.send(app, "subMblaDscsnList", function(pbSuccess){
//                        if(pbSuccess){
//                        }
//                    });;
//                }
//            });;
        }
    });;    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoadUpdate(/* cpr.events.CEvent */ e){
    
    console.log("교육관리 시작 1111 :::::::::::::::");
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
            util.Submit.send(app, "subDetailEduList", function(pbSuccess) {
                util.Control.redraw(app, "grpData");
            });
            // 조회 서브미션 호출
//            util.Submit.send(app, "subEduMngBassInfo", function(pbSuccess){
//                if(pbSuccess){
//                    
//                    console.log("EDU_BGNG_HR :::::::::::::::" + app.lookup("dmEduMngBassInfo").getValue("EDU_BGNG_HR"));
//                    console.log("EDU_END_HR :::::::::::::::" + app.lookup("dmEduMngBassInfo").getValue("EDU_END_HR"));
//                    console.log("startTime :::::::::::::::" + app.lookup("dmEduMngBassInfo").getValue("START_TIME"));
//                    
//                    app.lookup("cmnTimeCombo1").startTime = app.lookup("dmEduMngBassInfo").getValue("START_TIME");
//                    app.lookup("cmnTimeCombo1").startMinute = app.lookup("dmEduMngBassInfo").getValue("START_MINUTE");                    
//                    app.lookup("cmnTimeCombo1").endTime = app.lookup("dmEduMngBassInfo").getValue("END_TIME");
//                    app.lookup("cmnTimeCombo1").endMinute = app.lookup("dmEduMngBassInfo").getValue("END_MINUTE");                    
//                    app.lookup("cmnTimeCombo1").totalTime = app.lookup("dmEduMngBassInfo").getValue("EDU_COMPL_HR");
//                    
//                    // 조회 서브미션 호출
//                    util.Submit.send(app, "subCyberDscsnList", function(pbSuccess){
//                        if(pbSuccess){
//                            // 조회 서브미션 호출
//                            util.Submit.send(app, "subMblaDscsnList", function(pbSuccess){
//                                if(pbSuccess){
//                                }
//                            });;
//                        }
//                    });;
//            
//                    
//                    // 조회 서브미션 호출
//                    util.Submit.send(app, "subCyberDscsnUpdateList", function(pbSuccess){
//                        if(pbSuccess){
//                            
//                            // 조회 서브미션 호출
//                            util.Submit.send(app, "subMblaDscsnUpdateList", function(pbSuccess){
//                                if(pbSuccess){
//                                    util.Control.redraw(app, "grpData");                                    
//                                }
//                            });;
//                        }
//                    });;
//                }
//                
//                util.Control.redraw(app, "grpData");
//            });
        }
    });;    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(/* cpr.events.CPropertyChangeEvent */ e){
    
    console.log("e.property 000::::: " + e.property);
    console.log("e.property 111::::: " + e.newValue);
    
    if (e.property == "type") {
        if(e.newValue == "READ") {
            
            CUtype = e.newValue;
            util.Control.setReadOnly(app, true, "grpData");
            util.Control.setEnable(app, false, ["cbx5", "cbx6", "cbx7", "cbx8"]);
            util.Control.setVisible(app, true, ["opt10", "btnRevise", "btnDelete", "btnClose"]);
            onBodyLoadUpdate();
            
        } else if (e.newValue == "CREATE") {
            
            CUtype = e.newValue;
            util.Control.setVisible(app, true, ["dti1", "cmnTimeCombo1", "btnSave", "btnClose"]);
            onBodyLoadInsert();
            
        }
        
    } else if (e.property == "data") {
        
        app.lookup("dmSearch").build(e.newValue);
        console.log("22222222222 ==" + app.lookup("dmSearch").getValue("EDU_ESTBL_SN"));
        
    }
}

//=================================================================================
// [Control Event Function] : 그리드내의 전체선택 / 전체해제
//=================================================================================
/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * Editor : 정원제 프로
 */
function onCbx5Click(e){
    var cbx5 = e.control;
    
    var currVal = cbx5.value;
    
    console.log(currVal);
    
    if (currVal == 'T') {
        
        var findList = app.lookup("dsCyberNonAtndList").findAllRow("CHK == 'true'");
        console.log(findList);
        
        
        findList.forEach(function(each){
        	each.setValue("CHK", '');
        });
        
    } else if (currVal == 'F') {
        
        var findList = app.lookup("dsCyberNonAtndList").findAllRow("CHK == ''");
        console.log(findList);
        
        
        findList.forEach(function(each){
            each.setValue("CHK", true);
        });
        
    }
    
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * Editor : 정원제 프로
 */
function onCbx6Click(e){
    var cbx6 = e.control;
    
    var currVal = cbx6.value;
    
    console.log(currVal);
    
    if (currVal == 'T') {
        
        var findList = app.lookup("dsMblaNonAtndList").findAllRow("CHK == 'true'");
        console.log(findList);
        
        
        findList.forEach(function(each){
            each.setValue("CHK", '');
        });
        
    } else if (currVal == 'F') {
        
        var findList = app.lookup("dsMblaNonAtndList").findAllRow("CHK == ''");
        console.log(findList);
        
        
        findList.forEach(function(each){
            each.setValue("CHK", true);
        });
        
    }
    
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * Editor : 정원제 프로
 */
function onCbx7Click(e){
    var cbx7 = e.control;
    
    var currVal = cbx7.value;
    
    console.log(currVal);
    
    if (currVal == 'T') {
        
        var findList = app.lookup("dsCyberAtndList").findAllRow("CHK == 'true'");
        console.log(findList);
        
        
        findList.forEach(function(each){
            each.setValue("CHK", '');
        });
        
    } else if (currVal == 'F') {
        
        var findList = app.lookup("dsCyberAtndList").findAllRow("CHK == ''");
        console.log(findList);
        
        
        findList.forEach(function(each){
            each.setValue("CHK", true);
        });
        
    }
    
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * Editor : 정원제 프로
 */
function onCbx8Click(e){
    var cbx8 = e.control;
    
    var currVal = cbx8.value;
    
    console.log(currVal);
    
    if (currVal == 'T') {
        
        var findList = app.lookup("dsMblaAtndList").findAllRow("CHK == 'true'");
        console.log(findList);
        
        
        findList.forEach(function(each){
            each.setValue("CHK", '');
        });
        
    } else if (currVal == 'F') {
        
        var findList = app.lookup("dsMblaAtndList").findAllRow("CHK == ''");
        console.log(findList);
        
        
        findList.forEach(function(each){
            each.setValue("CHK", true);
        });
        
    }
    
}

//=================================================================================
// [Control Event Function] : 선택한(checked) RowData를 반대편 그리드로 이동
//=================================================================================
/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 사이버교육인원 => 
 */
function onBtn1Click(e){
    var btn1 = e.control;

//    Editor : 이태호 차장    
//    var objGrd    = app.lookup("grd1");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
//    
//    var dsCyberDscsnList = app.lookup("dsCyberNonAtndList");
//    var dsCyberDscsnChcList = app.lookup("dsCyberAtndList");
//    for(var i=0; i<dsCyberDscsnList.getRowCount(); i++){
//        var sFLNM_ENCPT = dsCyberDscsnList.getValue(i, "FLNM_ENCPT");
//        var sINST_NM = dsCyberDscsnList.getValue(i, "INST_NM");
//        
//        var sFilter = "CHK=='true'&&FLNM_ENCPT=='" + sFLNM_ENCPT + "'&&INST_NM=='" + sINST_NM + "'";
//        util.DataSet.copyToDataSet(app, "dsCyberNonAtndList", "dsCyberAtndList", sFilter);
//    }

    // Editor : 정원제 프로
    var delOrder = 0;
    var cbxAll = app.lookup("cbx5");
    var dsCyberList = app.lookup("dsCyberNonAtndList");
    var dsAtndCyberList = app.lookup("dsCyberAtndList");
    
    var chkList = dsCyberList.findAllRow("CHK == 'true'");
    
    console.log("BEFORE 사이버상담 총 건수 == " + dsCyberList.getRowCount());
    console.log("BEFORE 사이버 참석자 인원 == " + dsAtndCyberList.getRowCount());
    console.log("목록에서 선택된 리스트 == " + chkList.length);
    
    for (var i = 0 ; i < 2 ; i++) {
        
        if (i == 0) {
            
            chkList.forEach(function(each){
                
                each.setValue("CHK", '');
                dsAtndCyberList.addRowData(each.getRowData());
                
            });
            
        } else if (i == 1) {
            
            chkList.forEach(function(each){
            
                console.log("인덱스 == " + each.getIndex() + " / delOrder == " + delOrder);
                
                if (each.getIndex() == 0) {
                    
                    dsCyberList.realDeleteRow(0);
                    
                } else {
                    
                    dsCyberList.realDeleteRow(each.getIndex() - delOrder);
                    
                }
                
                delOrder++;
                console.log("증가후 delOrder == " + delOrder);
            
            });
            
        }
    }
    
    console.log("AFTER 사이버상담 총 건수 == " + dsCyberList.getRowCount());
    console.log("AFTER 사이버 참석자 인원 == " + dsAtndCyberList.getRowCount());
    
    app.lookup("opt5").value = dsAtndCyberList.getRowCount();
    
    if (cbxAll.checked) {
        cbxAll.value = 'F';
    } 
    
}

/*
 * 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 사이버교육인원 <=
 */
function onBtn2Click(e){
    var btn2 = e.control;

//    Editor : 이태호 차장    
//    var objGrd    = app.lookup("grd2");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
//    
//    var dsCyberDscsnChcList = app.lookup("dsCyberAtndList");
//    var dsCyberDscsnList = app.lookup("dsCyberNonAtndList");
//    
//    for(var i=dsCyberDscsnChcList.getRowCount(); i >= 0; i--){
//        
//        if(dsCyberDscsnChcList.getValue(i, "CHK") == "false"){
//            console.log("true::::::::::: " + i);
//            dsCyberDscsnChcList.realDeleteRow(i);            
//        }else{
//            console.log("false::::::::::: " + i);
//        }        
//    }

    // Editor : 정원제 프로
    var delOrder = 0;
    var cbxAll = app.lookup("cbx7");
    var dsAtndCyberList = app.lookup("dsCyberAtndList");
    var dsCyberList = app.lookup("dsCyberNonAtndList");
    
    var chkList = dsAtndCyberList.findAllRow("CHK == 'true'");
    
    console.log("BEFORE 사이버상담 총 건수 == " + dsCyberList.getRowCount());
    console.log("BEFORE 사이버 참석자 인원 == " + dsAtndCyberList.getRowCount());
    console.log("목록에서 선택된 리스트 == " + chkList.length);
    
    for (var i = 0 ; i < 2 ; i++) {
        
        if (i == 0) {
            
            chkList.forEach(function(each){
                
                each.setValue("CHK", '');
                dsCyberList.addRowData(each.getRowData());
                
            });
            
        } else if (i == 1) {
            
            chkList.forEach(function(each){
                
                console.log("인덱스 == " + each.getIndex() + " / delOrder == " + delOrder);
                
                if (each.getIndex() == 0) {
                    
                    dsAtndCyberList.realDeleteRow(0);
                    
                } else {
                    
                    dsAtndCyberList.realDeleteRow(each.getIndex() - delOrder);
                    
                }
                
                delOrder++;
                console.log("증가후 delOrder == " + delOrder);
            
            });
            
        }
    }
    
    console.log("AFTER 사이버상담 총 건수 == " + dsCyberList.getRowCount());
    console.log("AFTER 사이버 참석자 인원 == " + dsAtndCyberList.getRowCount());
    
    app.lookup("opt5").value = dsAtndCyberList.getRowCount();
    
    if (cbxAll.checked) {
        cbxAll.value = 'F';
    }
    
}

/*
 * 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 모바일교육인원 =>
 */
function onBtn3Click(e){
    var btn3 = e.control;

//    Editor : 이태호 차장   
//    var objGrd    = app.lookup("grd3");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
//    
//    var dsMblaDscsnList = app.lookup("dsMblaNonAtndList");
//    var dsMblaDscsnChcList = app.lookup("dsMblaAtndList");
//    for(var i=0; i<dsMblaDscsnList.getRowCount(); i++){
//        var sFLNM_ENCPT = dsMblaDscsnList.getValue(i, "FLNM_ENCPT");
//        var sINST_NM = dsMblaDscsnList.getValue(i, "INST_NM");
//        
//        var sFilter = "CHK=='true'&&FLNM_ENCPT=='" + sFLNM_ENCPT + "'&&INST_NM=='" + sINST_NM + "'";
//        util.DataSet.copyToDataSet(app, "dsMblaNonAtndList", "dsMblaAtndList", sFilter);
//    }

    // Editor : 정원제 프로
    var delOrder = 0;
    var cbxAll = app.lookup("cbx6");
    var dsMobileList = app.lookup("dsMblaNonAtndList");
    var dsAtndMobileList = app.lookup("dsMblaAtndList");
    
    var chkList = dsMobileList.findAllRow("CHK == 'true'");
    
    console.log("BEFORE 모바일상담 총 건수 == " + dsMobileList.getRowCount());
    console.log("BEFORE 모바일 참석자 인원 == " + dsAtndMobileList.getRowCount());
    console.log("목록에서 선택된 리스트 == " + chkList.length);
    
    for (var i = 0 ; i < 2 ; i++) {
        
        if (i == 0) {
            
            chkList.forEach(function(each){
                
                each.setValue("CHK", '');
                dsAtndMobileList.addRowData(each.getRowData());
                
            });
            
        } else if (i == 1) {
            
            chkList.forEach(function(each){
                
                console.log("인덱스 == " + each.getIndex() + " / delOrder == " + delOrder);
                
                if (each.getIndex() == 0) {
                    
                    dsMobileList.realDeleteRow(0);
                    
                } else {
                    
                    dsMobileList.realDeleteRow(each.getIndex() - delOrder);
                    
                }
                
                delOrder++;
                console.log("증가후 delOrder == " + delOrder);
            
            });
            
        }
    }
    
    console.log("AFTER 사이버상담 총 건수 == " + dsMobileList.getRowCount());
    console.log("AFTER 모바일 참석자 인원 == " + dsAtndMobileList.getRowCount());
    
    app.lookup("opt8").value = dsAtndMobileList.getRowCount();
    
    if (cbxAll.checked) {
        cbxAll.value = 'F';
    }
    
}

/*
 * 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 모바일교육인원 <=
 */
function onBtn4Click(e){
    var btn4 = e.control;

//    Editor : 이태호 차장  
//    var objGrd    = app.lookup("grd4");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
//    
//    var dsMblaDscsnChcList = app.lookup("dsMblaAtndList");
//    var dsMblaDscsnList = app.lookup("dsMblaNonAtndList");
//    
//    for(var i=dsMblaDscsnChcList.getRowCount(); i >= 0; i--){
//        
//        if(dsMblaDscsnChcList.getValue(i, "CHK") == "false"){
//            console.log("true::::::::::: " + i);
//            dsMblaDscsnChcList.realDeleteRow(i);            
//        }else{
//            console.log("false::::::::::: " + i);
//        }        
//    }   

    // Editor : 정원제 프로
    var delOrder = 0;
    var cbxAll = app.lookup("cbx8");
    var dsAtndMobileList = app.lookup("dsMblaAtndList");
    var dsMobileList = app.lookup("dsMblaNonAtndList");
    
    var chkList = dsAtndMobileList.findAllRow("CHK == 'true'");
    
    console.log("BEFORE 모바일상담 총 건수 == " + dsMobileList.getRowCount());
    console.log("BEFORE 모바일 참석자 인원 == " + dsAtndMobileList.getRowCount());
    console.log("목록에서 선택된 리스트 == " + chkList.length);
    
    for (var i = 0 ; i < 2 ; i++) {
        
        if (i == 0) {
            
            chkList.forEach(function(each){
                
                each.setValue("CHK", '');
                dsMobileList.addRowData(each.getRowData());
                
            });
            
        } else if (i == 1) {
            
            chkList.forEach(function(each){
                
                console.log("인덱스 == " + each.getIndex() + " / delOrder == " + delOrder);
                
                if (each.getIndex() == 0) {
                    
                    dsAtndMobileList.realDeleteRow(0);
                    
                } else {
                    
                    dsAtndMobileList.realDeleteRow(each.getIndex() - delOrder);
                    
                }
                
                delOrder++;
                console.log("증가후 delOrder == " + delOrder);
                
            });
            
        }
    }
    
    console.log("AFTER 모바일상담 총 건수 == " + dsMobileList.getRowCount());
    console.log("AFTER 모바일 참석자 인원 == " + dsAtndMobileList.getRowCount());
    
    app.lookup("opt8").value = dsAtndMobileList.getRowCount();
    
    if (cbxAll.checked) {
        cbxAll.value = 'F';
    }
    
}

//=================================================================================
// [Control Event Function] : 저장 / 수정 / 삭제 / 취소 / 닫기
//=================================================================================
/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtnSaveClick(e){
    
    var btnSave = e.control;
    
    var dmEduMngBassInfo = app.lookup("dmEduMngBassInfo");   
    
//    console.log("사이버교육인원수::::::::::: " + app.lookup("opt5").value);
//    console.log("모바일교육인원수::::::::::: " + app.lookup("opt8").value);
    
    dmEduMngBassInfo.setValue("EDU_BGNG_HR", app.lookup("cmnTimeCombo1").startTime + app.lookup("cmnTimeCombo1").startMinute); // 교육시작시간
    dmEduMngBassInfo.setValue("EDU_END_HR", app.lookup("cmnTimeCombo1").endTime + app.lookup("cmnTimeCombo1").endMinute); // 교육종료시간
    dmEduMngBassInfo.setValue("EDU_COMPL_HR", app.lookup("cmnTimeCombo1").totalTime); // 교육이수시간    
    dmEduMngBassInfo.setValue("CYBER_EDU_NOPE", app.lookup("opt5").value); // 사이버교육인원수
    dmEduMngBassInfo.setValue("MBLA_EDU_NOPE", app.lookup("opt8").value); // 모바일교육인원수
    
    // 유효성 Check
    var cyberAtndCount = app.lookup("dsCyberAtndList").getRowCount();
    var mobileAtndCount = app.lookup("dsMblaAtndList").getRowCount();
    
    if(!util.validate(app, "cmb1")) return false;
    if(!util.validate(app, "dti1")) return false;
    if(!util.validate(app, "cmnTimeCombo1")) return false;
    if(!util.validate(app, "ipb1")) return false;
    if(!util.validate(app, "ipb3")) return false;
    if(!util.validate(app, "ipb2")) return false;
    if((cyberAtndCount + mobileAtndCount) == 0) {
        
        util.Msg.alert(app, "교육 참석 인원을 설정해주세요.", null, function(){
            
        }, "알림");
        
        return false;
        
    } else {
        
        if (cyberAtndCount == 0) {
            
            util.Msg.alert(app, "사이버 참석 인원을 설정해주세요.", null, function(){
            
            }, "알림");
            
            return false;
            
        } else if (mobileAtndCount == 0) {
            
            util.Msg.alert(app, "모바일 참석 인원을 설정해주세요.", null, function(){
            
            }, "알림");
            
            return false;
            
        }
        
    }
    
    console.log("목록저장 시작 000 ::::::::::::::::: ");
    console.log("CUtype ==== " + CUtype);
    
//    var objGrd    = app.lookup("grd2");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
    
//    var voDsMapList = app.lookup("dsCyberAtndList");
//
//    console.log("voDsMapList.getRowCount() 시작 000 ::::::::::::::::: " + voDsMapList.getRowCount());
//   
//    for(var i=0; i<voDsMapList.getRowCount(); i++){ 
//        console.log("CHK 000::::::::::: " + app.lookup("dsCyberAtndList").getValue(i, "CHK"));
//         
//        voDsMapList.setValue(i, "OGDP_DEPT_CD", app.lookup("dsCyberAtndList").getValue(i, "OGDP_DEPT_CD")); // 소속부서코드
//        voDsMapList.setValue(i, "CNSLTNT_ID", app.lookup("dsCyberAtndList").getValue(i, "ENFSN_NO")); // 상담사아이디
//        voDsMapList.setValue(i, "EDU_ATND_YN", "Y"); // 교육참석여부
//        voDsMapList.setValue(i, "CTCPL_OTPT_NO", "0"); // 이수증출력번호
//    }
    
//    var objGrd    = app.lookup("grd4");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
    
//    var voDsMapList = app.lookup("dsMblaAtndList");
//
//    for(var i=0; i<voDsMapList.getRowCount(); i++){ 
//        console.log("CHK 000::::::::::: " + app.lookup("dsMblaAtndList").getValue(i, "CHK"));
//        
//        voDsMapList.setValue(i, "OGDP_DEPT_CD", app.lookup("dsMblaAtndList").getValue(i, "OGDP_DEPT_CD")); // 소속부서코드
//        voDsMapList.setValue(i, "CNSLTNT_ID", app.lookup("dsMblaAtndList").getValue(i, "ENFSN_NO")); // 상담사아이디
//        voDsMapList.setValue(i, "EDU_ATND_YN", "Y"); // 교육참석여부
//        voDsMapList.setValue(i, "CTCPL_OTPT_NO", "0"); // 이수증출력번호
//    }
    
    
    if (CUtype == "CREATE") {
        
        // 저장 서브미션 호출
        util.Submit.send(app, "subSaveEduMng", function(pbSuccess){
            
            if(pbSuccess){
                
                util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
                
                /** @type cpr.controls.MDIFolder */
                var mdi = app.getRootAppInstance().lookup("mdiCn");
                var item = mdi.getSelectedTabItem();
                mdi.close(item);
                
            }
            
        });
        
    } else if (CUtype == "READ") {
        
        util.Submit.send(app, "subUpdateEduMng", function(pbSuccess){
            
            if(pbSuccess) {
                
                util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
                
                /** @type cpr.controls.MDIFolder */
                var mdi = app.getRootAppInstance().lookup("mdiCn");
                var item = mdi.getSelectedTabItem();
                mdi.close(item);
                
            }
            
        });
        
    }
    
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtnReviseClick(e){
    
    var btnRevise = e.control;
    
    app.lookup("dsCyberNonAtndList").commit();
    app.lookup("dsCyberAtndList").commit();
    app.lookup("dsMblaNonAtndList").commit();
    app.lookup("dsMblaAtndList").commit();
    
    util.Control.setReadOnly(app, false, "grpData");
    util.Control.setEnable(app, true, ["cbx5", "cbx6", "cbx7", "cbx8"]);
    util.Control.setVisible(app, true, ["dti1", "cmnTimeCombo1", "btnSave", "btnCancel"]);
    util.Control.setVisible(app, false, ["opt10", "btnRevise", "btnDelete"]);
    
//    var dmEduMngBassInfo = app.lookup("dmEduMngBassInfo");   
//    
////    console.log("사이버교육인원수::::::::::: " + app.lookup("opt5").value);
////    console.log("모바일교육인원수::::::::::: " + app.lookup("opt8").value);
//    
//    dmEduMngBassInfo.setValue("EDU_BGNG_HR", app.lookup("cmnTimeCombo1").startTime + app.lookup("cmnTimeCombo1").startMinute); // 교육시작시간
//    dmEduMngBassInfo.setValue("EDU_END_HR", app.lookup("cmnTimeCombo1").endTime + app.lookup("cmnTimeCombo1").endMinute); // 교육종료시간
//    dmEduMngBassInfo.setValue("EDU_COMPL_HR", app.lookup("cmnTimeCombo1").totalTime); // 교육이수시간    
//    dmEduMngBassInfo.setValue("CYBER_EDU_NOPE", app.lookup("opt5").value); // 사이버교육인원수
//    dmEduMngBassInfo.setValue("MBLA_EDU_NOPE", app.lookup("opt8").value); // 모바일교육인원수
//    
//    console.log("목록수정 시작 000 ::::::::::::::::: ");
//            
////    var objGrd    = app.lookup("grd2");
////    var arr = [];
////    var vnRowData = objGrd.getSelectedRow().getRowData();
////    arr.push(vnRowData);
////    var oRow = objGrd.getSelectedRowIndex();
//    
//    var voDsMapList = app.lookup("dsCyberAtndList");
//
//    for(var i=0; i<voDsMapList.getRowCount(); i++){ 
//        console.log("CHK 000::::::::::: " + app.lookup("dsCyberAtndList").getValue(i, "CHK"));
//        
//        voDsMapList.setValue(i, "OGDP_DEPT_CD", app.lookup("dsCyberAtndList").getValue(i, "OGDP_DEPT_CD")); // 소속부서코드
//        voDsMapList.setValue(i, "CNSLTNT_ID", app.lookup("dsCyberAtndList").getValue(i, "ENFSN_NO")); // 상담사아이디
//        voDsMapList.setValue(i, "EDU_ATND_YN", "Y"); // 교육참석여부
//        voDsMapList.setValue(i, "CTCPL_OTPT_NO", "0"); // 이수증출력번호
//        
//        voDsMapList.setValue(i, "EDU_ATDRN_SN", app.lookup("dsCyberAtndList").getValue(i, "EDU_ATDRN_SN")); // 소속부서코드
//        voDsMapList.setValue(i, "EDU_ESTBL_SN", app.lookup("dsCyberAtndList").getValue(i, "EDU_ESTBL_SN")); // 소속부서코드
//    }
//    
////    var objGrd    = app.lookup("grd4");
////    var arr = [];
////    var vnRowData = objGrd.getSelectedRow().getRowData();
////    arr.push(vnRowData);
////    var oRow = objGrd.getSelectedRowIndex();
////    
//    var voDsMapList = app.lookup("dsMblaAtndList");
//
//    for(var i=0; i<voDsMapList.getRowCount(); i++){ 
//        console.log("CHK 000::::::::::: " + app.lookup("dsMblaAtndList").getValue(i, "CHK"));
//        
//        voDsMapList.setValue(i, "OGDP_DEPT_CD", app.lookup("dsMblaAtndList").getValue(i, "OGDP_DEPT_CD")); // 소속부서코드
//        voDsMapList.setValue(i, "CNSLTNT_ID", app.lookup("dsMblaAtndList").getValue(i, "ENFSN_NO")); // 상담사아이디
//        voDsMapList.setValue(i, "EDU_ATND_YN", "Y"); // 교육참석여부
//        voDsMapList.setValue(i, "CTCPL_OTPT_NO", "0"); // 이수증출력번호
//        
//        voDsMapList.setValue(i, "EDU_ATDRN_SN", app.lookup("dsMblaAtndList").getValue(i, "EDU_ATDRN_SN")); // 소속부서코드
//        voDsMapList.setValue(i, "EDU_ESTBL_SN", app.lookup("dsMblaAtndList").getValue(i, "EDU_ESTBL_SN")); // 소속부서코드
//    }
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSaveEduMng", function(pbSuccess){
//        if(pbSuccess){
//            util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
//        }
//    });
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function(){
        
        util.Submit.send(app, "subDeleteEduMng", function(pbSuccess){
            
            if(pbSuccess) {
                
                /** @type cpr.controls.MDIFolder */
                var mdi = app.getRootAppInstance().lookup("mdiCn");
                var item = mdi.getSelectedTabItem();
                mdi.close(item);
            }
            
        });
        
    }, null, "삭제 안내");
}

/*
 * "취소" 버튼(btnCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancelClick(e){
    var btnCancel = e.control;
    
    util.Submit.send(app, "subDetailEduList", function(pbSuccess) {
        
        if(pbSuccess) {
            
            util.Control.setReadOnly(app, true, "grpData");
            util.Control.setEnable(app, false, ["cbx5", "cbx6", "cbx7", "cbx8"]);
            util.Control.setVisible(app, false, ["dti1", "cmnTimeCombo1", "btnSave", "btnCancel"]);
            util.Control.setVisible(app, true, ["opt10", "btnRevise", "btnDelete"]);
            
        }
        
    });
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
//     var hostApp = app.getHostAppInstance();
//    
//    if (hostApp.hasAppMethod("selectMdiItem")) {
//        hostApp.callAppMethod("selectMdiItem", 1);       
//    }
    
    /** @type cpr.controls.MDIFolder */
    var mdi = app.getRootAppInstance().lookup("mdiCn");
    var item = mdi.getSelectedTabItem();
    mdi.close(item);

}