/************************************************
 * @파일명 : EduHrChartDtlAllInsert.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 7. 22. 오후 12:46:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = vdTodayDate.substring(0, 4) + vdTodayDate.substring(5, 7) + vdTodayDate.substring(8, 10); // 오늘일자(YYYYMMDD)
var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록

var mcCtrl = null;

var oResrceNo = ""; // 자원번호(교육과정)
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    var objDsMap = app.lookup("dmSearch");
    
    util.DataSet.clear(app, "dsEduHrDtList");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            util.DataSet.clear(app, "dsEduHrDtlRegExcelUpload");
            
            util.Control.redraw(app, "grpData");
            
            console.log("dsEduHrDtList ::::::::::::::: " + app.lookup("dsEduHrDtList").getRowCount());
            if (app.lookup("dsEduHrDtList").getRowCount() == "0") {
                app.lookup("btn4").enabled = false;
                app.lookup("btn3").enabled = false;
            } else {
                app.lookup("btn4").enabled = true;
                app.lookup("btn3").enabled = true;
            }
            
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
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 사업년도
            var objBizDs = app.lookup("dsBizYr");
            //            if(objBizDs.getRowCount() == 0) {
            //                // 테스트 데이터
            //                objBizDs.insertRowData(0, false, { "BIZ_YR" : "2022" });
            //                objBizDs.insertRowData(0, false, { "BIZ_YR" : "2021" });
            //            }
            
            //
            //            //월
            //            app.lookup("cmb1").selectItem(0);
            //            
            //            // 교육기관
            //            app.lookup("dsInst").insertRowData(0, false, {
            //                                                            "INST_NM": "여성가족부",
            //                                                            "INST_NO": "5" }); // TEST 데이터
            //            app.lookup("dsInst").insertRowData(0, false, {
            //                                                            "INST_NM": "선택",
            //                                                            "INST_NO": '' });
            //          
            console.log("교육기관 INST_TYPE_SE_CD::::::::::::::: " + app.lookup("dsInst").getValue(0, "INST_TYPE_SE_CD"));
            //            if (app.lookup("dsInst").getValue(0, "INST_TYPE_SE_CD") == "5") {
            //                app.lookup("cmb2").selectItem(1);
            //            } else {
            //            app.lookup("cmb2").selectItem(0);
            //            }
            
            // 
            //             // 교육과정
            //             app.lookup("dsResrce").insertRowData(0, false, {
            //                                                              "PVSN_RESRCE_NM": "자원 테스트",
            //                                                              "RESRCE_NO": "RS2022062900002",
            //                                                              "INST_NO": "5" }); // TEST 데이터
            // 
            //             app.lookup("dsResrce").insertRowData(0, false, {
            //                                                              "PVSN_RESRCE_NM": "선택",
            //                                                              "RESRCE_NO": '',
            //                                                              "INST_NO": '' });
            // 
            //            app.lookup("cmb3").selectItem(0);
            // 
            ////            // 교육구분
            //            app.lookup("dsEduProgrmSeCd").insertRowData(0, false, {
            //                                                                    "CMMNS_CD_VALUE_NM": "전체",
            //                                                                    "CMMNS_CD_VALUE": '' });
            //            app.lookup("cmb4").selectItem(0);
            
            onComBtnSearchClear(e);
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    
    var comBtnSearch1 = e.control;
    
    search();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e) {
    
    var comBtnSearch1 = e.control;
    
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    
    // 2. 검색조건 컨트롤 갱신
    try {
        
        app.lookup("cmb6").getItems().forEach((each, i) => {
            Number(each.value) === moment().year() ? app.lookup("cmb6").selectItem(i) : '';
        })
        moment().year() == Number(app.lookup("cmb6").getSelection()[0].value) ?
            '' : app.lookup("cmb6").selectItem(app.lookup("cmb6").getItems().length - 1);
    } catch (e) {
        app.lookup("cmb6").selectItem(0);
    }
    app.lookup("cmb1").selectItem(0);
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    if (app.lookup("cmb3").getItemCount() == 2)
        app.lookup("cmb3").selectItem(1);
    app.lookup("btn4").enabled = false;
    app.lookup("btn3").enabled = false;
    
    util.Control.redraw(app, "grpSearch");
    
    // 3. 이전검색 그리드 데이터셋 클리어
    util.DataSet.clear(app, "dsEduHrDtList");
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e) {
    var comSearchInput1 = e.control;
    util.Dialog.open(app, "app/subms/preconmng/wikoperrpt/EduHrChartDtlAllInsertPopup.clx", "강사정보", 440, 540, function( /*cpr.events.CUIEvent*/ e) {
        /** @type cpr.controls.Dialog */
    }, {}, {});
}

/*
 * 사용자 정의 컨트롤에서 complete 이벤트 발생 시 호출.
 * 자료내려받기 완료 후 발생 이벤트
 * 엑셀업로드버튼
 */
function onComBtnExcelUpload1Complete(e) {
    var comBtnExcelUpload1 = e.control;
    
    console.log("엑셀업로드버튼 ::::::::::::::: ");
    
    console.log("oResrceNooResrceNooResrceNo :::::::::::::::::::::" + oResrceNo);
    
    var dmEduCrseChk = app.lookup("dmEduCrseChk");
    dmEduCrseChk.setValue("oResrceNo", oResrceNo);
    
    util.Submit.send(app, "subEduCrseChk", function(pbSuccess) {
        if (pbSuccess) {
            console.log("교육과정확인 성공 111::::::::::::::: " + dmEduCrseChk.getValue("CHK"));
            console.log("교육과정확인 성공 222::::::::::::::: " + dmEduCrseChk.getValue("PROGRM_YMD_STR"));
            console.log("교육과정확인 성공 333::::::::::::::: " + dmEduCrseChk.getValue("PROGRM_YMD_END"));
            console.log("교육과정확인 성공 444::::::::::::::: " + dmEduCrseChk.getValue("PVSN_BGNG_YMD"));
            console.log("교육과정확인 성공 555::::::::::::::: " + dmEduCrseChk.getValue("PVSN_END_YMD"));
            
            if (dmEduCrseChk.getValue("CHK") != 0) {
                util.Msg.alert(app, "수업일자가 교육일정 범위에 포함되지 않습니다. \n수업일자를 다시 확인하시기 바랍니다. \n교육일정 " + dmEduCrseChk.getValue("PVSN_BGNG_YMD") + " ~ " + dmEduCrseChk.getValue("PVSN_END_YMD") + "\n수업시작일자 " + dmEduCrseChk.getValue("PROGRM_YMD_STR") + "\n수업종료일자 " + dmEduCrseChk.getValue("PROGRM_YMD_END"), null, function() {
                    dmEduCrseChk.clear();
                    app.lookup("dsEduHrDtlRegExcelUpload").revert();
                });
            } else {
                util.Submit.send(app, "subExcelUploadSave", function(pbSuccess) {
                    if (pbSuccess) {
                        console.log("엑셀업로드 성공 ::::::::::::::: ");
                        doList("save");
                    }
                });
            }
        }
    });
    
}

/*
 * "전체삭제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 전체삭제버튼
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
    console.log("전체삭제버튼 ::::::::::::::: ");
    console.log("dsEduHrDtlRegExcelUpload",app.lookup("dsEduHrDtlRegExcelUpload").getRowDataRanged());
    console.log("dsEduHrDtList",app.lookup("dsEduHrDtList").getRowDataRanged());
    
    util.Submit.send(app, "subAllDelSave", function(pbSuccess) {
        if (pbSuccess) {
            console.log("전체삭제버튼 성공 ::::::::::::::: ");
            doList("save");
        }
    });
    
}

/*
 * "스케줄 적용" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 스케쥴적용 버튼
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    
    console.log("스케쥴적용 ::::::::::::::: " + app.lookup("dmSearch").getValue("INST_NO"));
    
    var sMsg = "교육기관과 교육과정"
    var sMsgCfm = "스케줄 적용 시 엑셀업로드 데이터는 삭제됩니다. 적용하시겠습니까?"
    
    // 교육기관/교육과정 필수체크
    if ((app.lookup("dmSearch").getValue("RESRCE_NO") == null || app.lookup("dmSearch").getValue("RESRCE_NO") == "") ||
        (app.lookup("dmSearch").getValue("INST_NO") == null || app.lookup("dmSearch").getValue("INST_NO") == "")) {
        //{0}은(는) 필수 입력 항목입니다.
        util.Msg.alert(app, "WRN-M001", sMsg, "", "", app.lookup("cmb2"));
        
    } else {
        console.log("교육과정 not null::::::::::::::: " + app.lookup("dmSearch").getValue("RESRCE_NO"));
        
        util.Msg.confirm(app, sMsgCfm, "", function() {
            
            console.log("스케쥴적용 오키 ::::::::::::::: ");
            
            util.Submit.send(app, "subAplcnSave", function(pbSuccess) {
                if (pbSuccess) {
                    console.log("스케쥴적용 성공 ::::::::::::::: ");
                    doList("save");
                }
            });
        });
    }
}

/*
 * "강사정보조회" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 스케쥴적용 버튼
 */
function onBtn5Click(e) {
    
    var btn5 = e.control;
    var cmb2 = app.lookup("cmb2");
    if (cmb2.value == "") {
        //갱신된 데이터가 조회되었습니다.
        util.Msg.alert(app, "WRN-M001", ["교육기관"]);
        return false;
    }
    
    //선택한 교육기관 Label Get
    var objCmb = app.lookup("cmb2");
    var sItemLabel = null;
    for (var i = 0; i < objCmb.getItems().length; i++) {
        if (objCmb.getItem(i).value == objCmb.value) {
            sItemLabel = objCmb.getItem(i).label;
            break;
        }
    }
    console.log("나와라 ::" + objCmb.value);
    var initValue = {
        instNm: sItemLabel,
        instNo: objCmb.value
    }
    
    util.Dialog.open(app, "app/itgcm/crtrinfo/resrce/EduHrChartDtlMngPopup", "강사정보", 540, 340, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
    }, initValue);
}

/*
 * "엑셀템플릿" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 엑셀템플릿
 */
function onBtn7Click(e) {
    var btn7 = e.control;
    
    var oUntTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK");
    var vcGrid = app.lookup("grdExcelList");
    
    if (oUntTaskwk == "U09") { // 이주배경
        var exportTitle = "교육시간표_상세_일괄등록_템플릿(레인보우스쿨)";
        
        var dmDownload = app.lookup("dmDownload");
        dmDownload.setValue("exportTitle", exportTitle);
        
        util.Submit.send(app, "subDownload", function(pbSuccess) {
            
            if (pbSuccess) {
                util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/BulkPersonalInfoDownload", "개인정보 다운로드 사유 입력", 675, 410, function(e) {
                    
                    var dialog = e.control;
                    
                    if (dialog.returnValue != null && dialog.returnValue == "SUCCESS") {
                        // 개인정보가 포함시 권한이 있을경우
                        var _app = vcGrid.getAppInstance();
                        util.Grid.exportData(_app, vcGrid.id, exportTitle, null, "xlsx", null, true, null);
                    }
                }, {
                    "smsToken2": dmDownload.getValue("smsToken2"),
                    "exportTitle": dmDownload.getValue("exportTitle"),
                    "vcGrid": vcGrid
                });
            }
        });
        
    } else if (oUntTaskwk == "U10") { // 내일이룸
        var exportTitle = "교육시간표_상세_일괄등록_템플릿(내일이룸)";
        
        var dmDownload = app.lookup("dmDownload");
        dmDownload.setValue("exportTitle", exportTitle);
        
        util.Submit.send(app, "subDownload", function(pbSuccess) {
            
            if (pbSuccess) {
                util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/BulkPersonalInfoDownload", "개인정보 다운로드 사유 입력", 675, 410, function(e) {
                    
                    var dialog = e.control;
                    
                    if (dialog.returnValue != null && dialog.returnValue == "SUCCESS") {
                        // 개인정보가 포함시 권한이 있을경우
                        var _app = vcGrid.getAppInstance();
                        util.Grid.exportData(_app, vcGrid.id, exportTitle, null, "xlsx", null, true, null);
                    }
                }, {
                    "smsToken2": dmDownload.getValue("smsToken2"),
                    "exportTitle": dmDownload.getValue("exportTitle"),
                    "vcGrid": vcGrid
                });
            }
        });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    var cmb3 = app.lookup("cmb3");
    var objDs = app.lookup("dsResrce");
    
    console.log("cmb2 ::" + cmb2.value);
    console.log("cmb3 ::" + cmb3.value);
    console.log("objDs ::" + objDs);
    
    //    if (cmb2.value == '') {
    //        console.log("111 ::");
    //        objDs.setFilter("INST_NO == ''");
    //    } else {
    //        console.log("222 ::" + cmb2.value);
    //        objDs.setFilter("INST_NO == " + cmb2.value);
    //    }
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else
        cmb3.selectItem(0);
}

var check = false;

/*
 * 사용자 정의 컨트롤에서 btn-click 이벤트 발생 시 호출.
 * 버튼 클릭이벤트
 */
function onComBtnExcelUpload1BtnClick(e) {
    var comBtnExcelUpload1 = e.control;
    
    console.log("엑셀업로드 :::::::::::::::::::::" + app.lookup("cmb3").value);
    
    if (app.lookup("cmb3").value == "" || app.lookup("cmb3").value == null) {
        util.Msg.alert(app, "INF-M000", ["교육과정을 선택해주세요."]);
        return false;
    }
    
    if (check) {
        return check;
    }
    
    check = true;
    app.lookup("comBtnExcelUpload1").callAppMethod("onBtnExlUploadClick");
    check = false;
    
    return false;
}

function befCheckFunc() {
    
}
exports.befCheckFunc = befCheckFunc;
/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {
    var cmb3 = e.control;
    
    console.log(" 교육과정 :::::::::::::::::::::" + app.lookup("cmb3").value);
    
    oResrceNo = app.lookup("cmb3").value;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e) {
    var cmb6 = e.control;
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else
        cmb3.selectItem(0);
}