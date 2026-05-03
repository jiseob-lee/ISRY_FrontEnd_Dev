///************************************************
// * @파일명 : srvcResrceList.js
// * @프로그램명 :  
// * @작성자 : You Minsang
// * @작성일자: 2022. 4. 29. 오후 3:16:27
// * @수정로그 : 
// * [일자, 수정자] 내용 
// ************************************************/
//
////=================================================================================
//// [Object Setting]
////================================================================================= 
var util = createCommonUtil();
//
////=================================================================================
//// [Function]
////================================================================================= 
//
///**
// * 목록 데이터 조회
// * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
// */
//function doList(psStatus) {
//    
//    //조회 서브미션 호출
//    util.Submit.send(app, "subList", function(pbSuccess) {
//        if (pbSuccess) {
//            if (psStatus == "save") {
//                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
//            } else {
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
//            }
//        }        
//    });
//}
//exports.doList = doList;
//
///**
// * 저장 서브미션 호출
// */
//function doSave() {
//    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdMainList", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdMainList")) return false;
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSave", function(pbSuccess) {
//        if (pbSuccess) {
//            doList("save");
//        }
//    });
//}
//
///**
// * 조회 기능 처리
// */
//function search() {
//    
//    // 조회조건 유효성 체크
//    if (!util.validate(app, "grpSearch")) return false;
//    
//    doList();
//}
//
////=================================================================================
//// [Control Event Function]
////=================================================================================
//
///*
// * 루트 컨테이너에서 load 이벤트 발생 시 호출.
// * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
// */
//function onBodyLoad( /* cpr.events.CEvent */ e) {
//    
//    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
//    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
//        if (pbSuccess) {
//            
//            var vsSysDate = util.DataMap.getValue(app, "dmTime", "strSysDate");
//            
//            // 서비스 년도 기본값 적용(현재년도)
//            app.lookup("dtiYear").value = moment(vsSysDate).format("YYYY");
//            
//            // 서비스 자원 분류 콤보 초기화
//            var vcCmbSvcLv1 = app.lookup("cmbSvcLv1");
//            var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
//            var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
//            var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");              
//                        
//            vcCmbSvcLv2.setFilter("value == ''");
//            vcCmbSvcLv3.setFilter("value == ''");
//            vcCmbSvcLv4.setFilter("value == ''");
//            
//            // 조회 버튼 클릭                       
//            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
//        }
//    });
//}
//
///*
// * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
// * 조회버튼 클릭시 이벤트
// */
//function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
//    
//    // 그리드 데이터 변경사항 체크
//    if (util.Grid.isModified(app, "grdMainList", "CRM", search)) return false;
//    
//    search();
//}
//
///*
// * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
//    
//    util.DataMap.reset(app, "dmSearchParam");
//    util.Control.redraw(app, "grpSearch");
//}
//
///*
// * "승인처리" 버튼(btn2)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtn2Click( /* cpr.events.CMouseEvent */ e) {
//    /** 
//     * @type cpr.controls.Button
//     */
//    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_004", "승인처리", 640, 190, function(e) {
//        //콜백함수
//        var dialog = e.control;
//        var returnValue = dialog.returnValue;
//        
//        if (!ValueUtil.isNull(returnValue)) {
//            var vnSeltRowIdx = util.Grid.getIndex(app, "grdMainList");
//            var rtnTxt = "";
//            
//            if (returnValue["APRV_YN"] == "01") {
//                rtnTxt = "승인";
//            } else if (returnValue["APRV_YN"] == "02") {
//                rtnTxt = "반려";
//            }
//            
//            util.Grid.setCellValue(app, "grdMainList", "APRV_YN", rtnTxt);
//            util.Grid.setCellValue(app, "grdMainList", "AUTZR_NO", returnValue["AUTZR_NO"]);
//            util.Grid.setCellValue(app, "grdMainList", "APRV_DT", returnValue["APRV_DT"]);
//            util.Grid.setCellValue(app, "grdMainList", "RJCT_CS_CN", returnValue["RJCT_CS_CN"]);
//            util.Grid.setCellValue(app, "grdMainList", "APRV_CN", returnValue["APRV_CN"]);
//        }
//        
//    });
//}
//
///*
// * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
// * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
// */
//function onCmbSvcLv1SelectionChange(e) {
//    var cmbSvcLv1 = e.control;
//    var vaNewSelt = e.newSelection;
//    
//    // 선택된 행이 없다면 예외처리
//    if (vaNewSelt.length < 1) return;
//    
//    var vsNewVal = vaNewSelt[0].value;
//    
//    var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
//    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
//    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
//    
//    /*
//     * TODO 공통코드에 부모값 존재시 상위코드로 데이터를 분류합니다.
//     * 현재는 공통코드에 부모값이 존재하지 않기때문에 substring으로 분할하여 사용합니다.
//     * 
//     * putValue api는 데이터 변경이후 후속 이벤트를 발생시키지 않습니다.
//     * setValue로 데이터 변경시 selection-change 이벤트가 발생됩니다.
//     * 
//     * 콤보박스의 filter 조건은 스크립트는 아래와 같이 적용하며
//     * propertie창의 filterExp 속성값으로도 적용가능합니다.
//     * 상세 화면은 스크립트로 적용하지 않고 filterExp로 적용했으니 참고바랍니다.
//     * 권장사항은 filterExp에서 적용하는 방식입니다.(load, selection-change 에서 각각 걸어줄 필요가 없음)
//     */
//    
//    vcCmbSvcLv2.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
//    
//    // 대분류 변경시 하위 콤보 초기화
//    vcCmbSvcLv2.putValue("");
//    vcCmbSvcLv3.putValue("");
//    vcCmbSvcLv4.putValue("");
//}
//
///*
// * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
// * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
// */
//function onCmbSvcLv2SelectionChange(e) {
//    var cmbSvcLv2 = e.control;
//    var vaNewSelt = e.newSelection;
//    
//    // 선택된 행이 없다면 예외처리
//    if (vaNewSelt.length < 1) return;
//    
//    var vsNewVal = vaNewSelt[0].value;
//    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
//    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
//    
//    vcCmbSvcLv3.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 4) =='" + vsNewVal + "'");
//    
//    vcCmbSvcLv3.putValue("");
//    vcCmbSvcLv4.putValue("");
//}
//
///*
// * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
// * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
// */
//function onCmbSvcLv3SelectionChange(e) {
//    var cmbSvcLv3 = e.control;
//    var vaNewSelt = e.newSelection;
//    
//    // 선택된 행이 없다면 예외처리
//    if (vaNewSelt.length < 1) return;
//    
//    var vsNewVal = vaNewSelt[0].value;
//    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
//    
//    vcCmbSvcLv4.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "'");
//    
//    vcCmbSvcLv4.putValue("");
//}
//
///*
// * "자원제공서비스관리 등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtn4Click2(e) {
//    
//    openDtlMenu("CREATE");
//}
//
/**
 * 상세화면을 호출합니다.
 * @param {"CREATE" | "READ"} psType CRUD Type
 * @param {Object} poInitValue initValue
 */
function openDtlMenu(psType, poInitValue) {
    
    // TODO 타이틀명, 메뉴 path 적용 개선
    
    // 사용자 업무 시스템 코드반환 
    var vsUserAgencyCd = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
    
    // TODO 사용자 업무 시스템 코드에 따라 호출할 clx화면 appId 분기처리
    var vsAppId = "app/exam/demo/uIBogun/bogunTheme1-2";
    var vsAppNm = "서비스 자원관리 상세";
    
    // isExistTabItem api로 상세 화면이 오픈되어 있는지여부 확인
    var vbIsExistTabItem = util.isExistTabItem(app, vsAppId, vsAppNm);
    
    util.openMainMenu(app, vsAppId, vsAppNm, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        
        // 상세화면의 onload success 이 후 동작처리
        // TODO 공통쪽으로 기능을 뺄지 검토예정
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                var voEmbApp = pcEmb.getEmbeddedAppInstance();
                
                // 상세 화면이 오픈되어 있지않을 경우 onLoad 서브미션의 success 이벤트에서 데이터 적용  
                if (!vbIsExistTabItem) {
                    // 상세화면의 서브미션 subOnLoad에 이벤트 적용
                    voEmbApp.lookup("subOnLoad").addEventListenerOnce("submit-success", function() {
                        
                        // setDtlInfo 함수 존재여부 확인 후 실행
                        if (voEmbApp.hasAppMethod("setDtlInfo")) {
                            voEmbApp.callAppMethod("setDtlInfo", psType, poInitValue);
                        }
                    });
                } else { // 이미 화면이 오픈되어 있을경우 작업처리
                    if (voEmbApp.hasAppMethod("setDtlInfo")) {
                        voEmbApp.callAppMethod("setDtlInfo", psType, poInitValue);
                    }
                }
            });
        } else {
            var voEmbApp = pcEmb.getEmbeddedAppInstance();
            
            // 상세 화면이 오픈되어 있지않을 경우 onLoad 서브미션의 success 이벤트에서 데이터 적용  
            if (!vbIsExistTabItem) {
                // 상세화면의 서브미션 subOnLoad에 이벤트 적용
                voEmbApp.lookup("subOnLoad").addEventListenerOnce("submit-success", function() {
                    
                    // setDtlInfo 함수 존재여부 확인 후 실행
                    if (voEmbApp.hasAppMethod("setDtlInfo")) {
                        voEmbApp.callAppMethod("setDtlInfo", psType, poInitValue);
                    }
                });
            } else { // 이미 화면이 오픈되어 있을경우 작업처리
                if (voEmbApp.hasAppMethod("setDtlInfo")) {
                    voEmbApp.callAppMethod("setDtlInfo", psType, poInitValue);
                }
            }
        }
    });
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdMainListRowDblclick(e) {
    var grdMainList = e.control;
    
    // 선택된 rowIdx를 기준으로 cellValue를 반환(key값인 자원번호 취득)
    var vsResrecNo = util.Grid.getCellValue(app, "grdMainList", "RESRCE_NO");
    var vsSrvcTypeSeCd = util.Grid.getCellValue(app, "grdMainList", "SRVC_TYPE_SE_CD");
    
    var voInitValue = {
        "RESRCE_NO": vsResrecNo,
        "SRVC_TYPE_SE_CD": vsSrvcTypeSeCd
    };
    
    openDtlMenu("READ", voInitValue);
}
//
///*
// * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
// * 조회 이벤트
// */
//function onCsiRsfrInstNoSearch(e) {
//    var csiRsfrInstNo = e.control;
//    
//    alert("TODO 자원제공주체 검색 팝업 호출(임시 여성가족부[5])");
//    /* 
//     * 실제 자원제공주체명을 인풋박스로 입력받아 쿼리에서 LIKE 조건을 쓸경우
//     * SAA000 통합기관 테이블과 조인시켜 조회조건 적용
//     * 현재는 서브쿼리로 일치하는 값을 가져옴 
//     */
//    
//    // 다이얼로그에서 returnValue가 아래와 같다고 가정
//    var voReturnVal = {
//        "RSFR_INST_NO": "5",
//        "RSFR_INST_NM": "여성가족부",
//    }
//    
//    // 실제 조회할 데이터는 dmSearch에 넣고
//    util.DataMap.setValue(app, "dmSearchParam", "RSFR_INST_NO", voReturnVal["RSFR_INST_NO"]);
//    
//    // 조회화면에 보여줄 LABEL값을 서치인풋 값에 넣는다.
//    csiRsfrInstNo.value = voReturnVal["RSFR_INST_NM"];
//    
//}

/*
 * "자원제공서비스관리 등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    openDtlMenu("READ");
}
