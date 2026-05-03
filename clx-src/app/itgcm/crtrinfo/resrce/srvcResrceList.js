/************************************************
 * @파일명     : srvcResrceList.js
 * @프로그램명 : 자원제공서비스 목록조회 
 * @작성자     : Kwon.Min.Seo
 * @작성일자   : 2022. 5. 16. 오후 4:55:52
 * @수정로그 : 
 * [일자, 수정자] 내용  
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();
var vsSysMenuNo   = app.getRootAppInstance().lookup("cmbUserWork").value;   // 시스템메뉴번호
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)
var vsYear        = moment().subtract(0, "months").format("YYYY");          // 오늘일자(YYYY)

var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무

var msCrudType    = "READ"; // step에 따른 탭 상태
var groupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");         // 종사자역할구분
var agencyContacts = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[3]; // 기관유형

var gency = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
var instNo = util.Auth.getUserInfo(app, "INST_NO");
var instNm = util.Auth.getUserInfo(app, "INST_NM");

/**
 * 20230418 Taesoo Song 추가.
 * 1 : 여성가족부
 * 2 : 지방경찰청, 시도교육청
 * 3 : 경찰서
 * 4 : 중앙관리기관
 * 5 : 시도 및 시도수행기관
 * 6 : 한국생산성본부, 이주배경청소년지원제단
 * 8 : 시군구 및 시군구수행기관
 */
var instTypeSeCd = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");         // 기관구분유형
var instTypeDiv = groupAuthrtSeCd.substr(0,1);
var roleDiv = groupAuthrtSeCd.substr(1,1);
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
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
//exports.doList = doList;

/**
 * 저장 서브미션 호출
 */
function doSave() {

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdMainList", "MSG")) return false;

    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdMainList")) return false;

    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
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
    
    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");

//    voDsMap.setValue( "SRVC_YR",   vsYear);

    /* 2023.03.22 YOO.CHI.HOON단위업무구분(제공주체, 자원제공주체 기관의 단위업무)*/
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    
    /* 2023.04.17 Taesoo Song 소속기관자원제공주체 상태 값  디폴트 셋팅. */
    checkCbxValue();
    
    /* 2023.05.02 YOO.CHI.HOON단위업무구분(사용여부 '예' 사용여부로 검색조건 가능하도록 함 개발#268)*/
    voDsMap.setValue("USE_YN", 'Y');
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {

            // 서비스 자원 분류 콤보 초기화
            var vcCmbSvcLv1 = app.lookup("cmbSvcLv1");
            var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
            var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
            var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");              

            vcCmbSvcLv2.setFilter("value == ''");
            vcCmbSvcLv3.setFilter("value == ''");
            vcCmbSvcLv4.setFilter("value == ''");
            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            
            /*
             * 승인 권한이 있는 유저만 버튼 노출되도록 수정. 
             * 여가부,개발원은 모든 기관 승인
             * 이주,내일은  자신 하위(1단계) 기관만 승인, 본인등록기관 제외
             * 이주,내일을 제외한 나머지 기관은 등록기관내 총괄,기관 관리자승인 처리 (담당자 소속 기관)
             */
            //시스템 총괄 관리자는 모든 기관 승인이 가능해야 함.
            if (groupAuthrtSeCd == "100" || groupAuthrtSeCd == "200") {
                util.Control.setVisible(app, true, "btn2");
            } else {
                // 이주, 내일 기존 로직 따라가도록 처리.
                if((untTaskwk == "U09" || untTaskwk == "U10")){
                    if (instTypeSeCd == "8") {
                        util.Control.setVisible(app, false, "btn2");
                    } else if (instTypeSeCd == "6") {
                        util.Control.setVisible(app, true, "btn2");
                    }
                } else {
                    // 이주, 내일을 제외한 나머지 업무단의 총괄, 기관 관리자는 승인 가능토록 처리.
                    if (roleDiv == "1" || roleDiv == "2") {
                        util.Control.setVisible(app, true, "btn2");
                    } else {
                        util.Control.setVisible(app, false, "btn2");
                    }
                }
            }
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {

    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdMainList", "CRM", search)) return false;

    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;

    var voDmSearchParam = app.lookup("dmSearch");
    var vbSearchKeyWord = false;

    voDmSearchParam.getColumnNames().forEach(function(colNm){
        if(colNm != "strSearchKey"){
            var vsVal = voDmSearchParam.getValue(colNm);
            if(!ValueUtil.isNull(vsVal)){
                vbSearchKeyWord = true;
                return false;
            }
        }               
    });
    if(vbSearchKeyWord){
        app.lookup("subList").addRequestData(voDmSearchParam);
        vbSearchKeyWord = false;
    }

    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    var cbx1    = app.lookup("cbx1");
    cbx1.value = 'Y';    
    
    var voDsMap = app.lookup("dmSearch");
    
//    voDsMap.setValue( "SRVC_YR",   vsYear);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    checkCbxValue();
    voDsMap.setValue("USE_YN", 'Y');    
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv1SelectionChange(e) {
    var cmbSvcLv1 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    /*
     * TODO 공통코드에 부모값 존재시 상위코드로 데이터를 분류합니다.
     * 현재는 공통코드에 부모값이 존재하지 않기때문에 substring으로 분할하여 사용합니다.
     * 
     * putValue api는 데이터 변경이후 후속 이벤트를 발생시키지 않습니다.
     * setValue로 데이터 변경시 selection-change 이벤트가 발생됩니다.
     * 
     * 콤보박스의 filter 조건은 스크립트는 아래와 같이 적용하며
     * propertie창의 filterExp 속성값으로도 적용가능합니다.
     * 상세 화면은 스크립트로 적용하지 않고 filterExp로 적용했으니 참고바랍니다.
     * 권장사항은 filterExp에서 적용하는 방식입니다.(load, selection-change 에서 각각 걸어줄 필요가 없음)
     */
    
    vcCmbSvcLv2.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e) {
    var cmbSvcLv2 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    vcCmbSvcLv3.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 4) =='" + vsNewVal + "'");
    
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e) {
    var cmbSvcLv3 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    vcCmbSvcLv4.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "'");
    
    vcCmbSvcLv4.putValue("");
}

/*
 * "자원제공서비스관리 등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click2(e) {
    
    openDtlMenu("CREATE");
}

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
    var vsAppId = "app/itgcm/crtrinfo/resrce/srvcResrceInsert";
    var vsAppNm = "";
    
    if(psType == "CREATE"){
        vsAppNm = "자원제공서비스 등록";
    }else if(psType == "READ"){
        vsAppNm = "자원제공서비스 상세";
    }else{
        vsAppNm = "자원제공서비스 등록";
    }
    
    // isExistTabItem api로 상세 화면이 오픈되어 있는지여부 확인
    var vbIsExistTabItem = util.isExistTabItem(app, vsAppId, vsAppNm);
    console.log("vbIsExistTabItem = " + vbIsExistTabItem);  // 열려있으면 true, 안열려있으면 false
    
    util.openMainMenu(app, vsAppId, vsAppNm, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        
        // 상세화면의 onload success 이후 동작처리
        // TODO 공통쪽으로 기능을 뺄지 검토예정
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                var voEmbApp = pcEmb.getEmbeddedAppInstance();
                
                // 상세 화면이 오픈되어 있지않을 경우 onLoad 서브미션의 success 이벤트에서 데이터 적용  
                if (!vbIsExistTabItem) {
                    // 상세화면의 서브미션 subOnLoad에 이벤트 적용
                    voEmbApp.lookup("subOnLoad").addEventListenerOnce("submit-success", function() {
                        console.log("subOnLoad success 탐");
                        // setDtlInfo 함수 존재여부 확인 후 실행
                        if (voEmbApp.hasAppMethod("setDtlInfo")) {
                            console.log("setDtlInfo 함수 존재여부 확인 후 실행");
                            voEmbApp.callAppMethod("setDtlInfo", psType, poInitValue);
                        }
                    });
                } else { // 이미 화면이 오픈되어 있을경우 작업처리
                    if (voEmbApp.hasAppMethod("setDtlInfo")) {
                        console.log("이미 화면이 오픈되어 있을경우 작업처리");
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
                    console.log("subOnLoad success 탐");
                    // setDtlInfo 함수 존재여부 확인 후 실행
                    if (voEmbApp.hasAppMethod("setDtlInfo")) {
                        console.log("setDtlInfo 함수 존재여부 확인 후 실행");
                        voEmbApp.callAppMethod("setDtlInfo", psType, poInitValue);
                    }
                });
            } else { // 이미 화면이 오픈되어 있을경우 작업처리
                if (voEmbApp.hasAppMethod("setDtlInfo")) {
                    console.log("이미 화면이 오픈되어 있을경우 작업처리");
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
    
//    var userInfo = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
//    //console.log(userInfo);
//    
//    var voMainAppIns = app.getRootAppInstance();
//    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값
//    console.log(vsSysCode);
//    
//    
//    var grdList = e.control;
//    var vnRowData = grdList.getSelectedRow().getRowData();
//    
//   
//     // 디딤센터 149, 드림마을 150, 이주배경 151
//        if ( vsSysCode == 149 || vsSysCode == 150 || vsSysCode == 151){
//            
//          util.openMainMenu(app, "app/itgcm/std/itgcm_sc_std_31_2", "자원제공서비스관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//              pcEmb.ready(function() {
//                  pcEmb.setAppProperties({
//                      "type": "READ",
//                      "data": vnRowData
//                  });
//              })
//          });
//    
//          
//        }
//        // 내일이룸 152
//        else if(vsSysCode == 152){
//            
//        util.openMainMenu(app, "app/itgcm/std/itgcm_sc_std_31_3", "자원제공서비스관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//            pcEmb.ready(function() {
//                pcEmb.setAppProperties({
//                    "type": "READ",
//                    "data": vnRowData
//                });
//            })
//        });
//            
//            
//        }
//        
//        else {
//            
//        util.openMainMenu(app, "app/itgcm/std/itgcm_sc_std_031", "자원제공서비스관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//            pcEmb.ready(function() {
//                pcEmb.setAppProperties({
//                    "type": "READ",
//                    "data": vnRowData
//                });
//            })
//        });
//            
//            
//        }
    
    // 선택된 rowIdx를 기준으로 cellValue를 반환(key값인 자원번호 취득)
    var vsResrecNo = util.Grid.getCellValue(app, "grdMainList", "RESRCE_NO");           //  자원번호
    var vsSrvcTypeSeCd = util.Grid.getCellValue(app, "grdMainList", "SRVC_TYPE_SE_CD"); //  서비스유형구분코드
    
    var voInitValue = {
        "RESRCE_NO": vsResrecNo,
        "SRVC_TYPE_SE_CD": vsSrvcTypeSeCd
    };
    
    openDtlMenu("READ", voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onCsiRsfrInstNoSearch(e) {
    var csiRsfrInstNo = e.control;
    
    alert("TODO 자원제공주체 검색 팝업 호출(임시 여성가족부[5])");
    /* 
     * 실제 자원제공주체명을 인풋박스로 입력받아 쿼리에서 LIKE 조건을 쓸경우
     * SAA000 통합기관 테이블과 조인시켜 조회조건 적용
     * 현재는 서브쿼리로 일치하는 값을 가져옴 
     */
    
    // 다이얼로그에서 returnValue가 아래와 같다고 가정
    var voReturnVal = {
        "RSFR_INST_NO": "5",
        "RSFR_INST_NM": "여성가족부",
    }
    
    // 실제 조회할 데이터는 dmSearch에 넣고
    util.DataMap.setValue(app, "dmSearchParam", "RSFR_INST_NO", voReturnVal["RSFR_INST_NO"]);
    
    // 조회화면에 보여줄 LABEL값을 서치인풋 값에 넣는다.
    csiRsfrInstNo.value = voReturnVal["RSFR_INST_NM"];
    
}

/*
 * "승인처리" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){
    var btn2 = e.control;
    
    var voInitValue = [];
    var chkIdx = app.lookup("grdMainList").getCheckRowIndices();
    if(chkIdx.length == 0){util.Msg.alert(app, "승인(반려)처리 하실 항목을 선택해 주십시요."); return false;}
    
    for(var i=0; i<chkIdx.length; i++) {
        var sAprvStts = app.lookup("dsList").getValue(chkIdx[i], "APRV_STTS_SE_CD");
        
        if(sAprvStts == "2"){util.Msg.alert(app, "이미 승인처리된 항목입니다."); return false;}
        if(sAprvStts == "3"){util.Msg.alert(app, "이미 반려처리된 항목입니다."); return false;}
        
        voInitValue[i] = {"RESRCE_NO": app.lookup("dsList").getValue(chkIdx[i], "RESRCE_NO")}
    }

    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/aprvPrcsPop", "승인(반려)처리", 640, 180, function(e){
        //콜백함수
        var dialog = e.control;
        
        // 조회 버튼 클릭                       
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        
    }, voInitValue);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onSipb_CONSTT_INST_NOSearch(e){
    
    var sipb_CONSTT_INST_NO = e.control;

    var detailUrl      = "app/itgcms/syscmmn/popup/ResrceOrganizationView";
    var detailTitle    = "자원제공주체 조회"; //자원에서 기관조회 팝업 오픈시 타이틀 변경
    var vsInstTypeSeCd = "";               //기관유형구분
    var vsInstNm       = app.lookup("dmSearch").getValue("RSFR_INST_NM"); // 자원제공주체명
    var voInitValue    = {"INST_TYPE_SE_CD" : vsInstTypeSeCd
                         ,"INST_NM"         : vsInstNm };

    util.Dialog.open(app, detailUrl, detailTitle, 1200, 600, function(e) {
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            util.DataMap.setValue(app, "dmSearch", "RSFR_INST_NO", voReturnVal.getValue("INST_NO"));
            util.DataMap.setValue(app, "dmSearch", "RSFR_INST_NM", voReturnVal.getValue("INST_NM"));

            util.Control.redraw(app, "grpSearch");

        }
    }, voInitValue);
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */ 
function onGrdMainListRowCheck(e){                      // 2022-11-18 요건정리 후 적용여부 확인
    var grdMainList = e.control;
    
    var dsList = app.lookup("dsList");
    
    var nIdx = util.Grid.getIndex(app, "grdMainList");
    console.log("nIdx : " + nIdx);
    
    var sRsfrInstNo = util.Grid.getCellValue(app, "grdMainList", "RSFR_INST_NO", nIdx); // 제공주체
    console.log("sRsfrInstNo : " + sRsfrInstNo);
    var sUnt = util.Grid.getCellValue(app, "grdMainList", "UNT_TASKWK_SE_CD", nIdx); // 단위업무구분코드
    var PIC_UP_INST_NO = util.Grid.getCellValue(app, "grdMainList", "PIC_UP_INST_NO", nIdx); // 상위
    var PIC_INST_NO = util.Grid.getCellValue(app, "grdMainList", "PIC_INST_NO", nIdx); // 담당자 기관.
    /*
     * 체크박스 선택 여부 수정 쿼리로 승인 할 수 있는 목록만 축출하도록 처리. Taesoo Song 20230418
     * 시스템총괄관리자 모든 기관 승인.
     * 이주, 내일 :자신하위(1단계) 기관만 승인 본인등록기관 제외
     * 나머지 : 등록기관내에서 승인(담당자 소속 기관)
     */
    // 시스템 총괄 관리자는 모든 목록 승인 가능.
    
    if(groupAuthrtSeCd == "100" || groupAuthrtSeCd == "200") {  //2022.12.05단위업무 판단은 추후 예정
        grdMainList.setCheckRowIndex(nIdx, true);
    } else {
        if((untTaskwk == "U09" || untTaskwk == "U10") && instTypeSeCd == "6" && (PIC_UP_INST_NO == instNo)){
            //이주/내일(8:시군구수행기관) : 위탁기관에서 등록한 자원제공서비스을 동일 단위업무구분으로 이주/내일(6:재단및기관)의 상위기관에서 승인처리
            grdMainList.setCheckRowIndex(nIdx, true);
            
        //}else if((sRsfrInstNo == instNo) && (groupAuthrtSeCd+'').substr(1, 2) == '10'){
        // 2023-04-05 총괄관리자 또는 기관관리자 승인 가능하게 변경 Taesoo Song
        // 20230420 담당자 소속기관 종사자는 다 승인 가능토록 변경. Taesoo Song
        //}else if((PIC_INST_NO == instNo) && ((groupAuthrtSeCd+'').substr(1, 2) == '10' || (groupAuthrtSeCd+'').substr(1, 2) == '20')){ 
        }else if((PIC_INST_NO == instNo)){ 
            //해당기관에서 등록한 자원제공서비스을 동일기관에서 승인처리
            grdMainList.setCheckRowIndex(nIdx, true);
        }else{
            grdMainList.setCheckRowIndex(nIdx, false);
        }
    }
    
    app.lookup("grpData").redraw();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    util.DataSet.clear(app, "dsList");
    util.Control.redraw(app, "grpSearch");

    var voDsMap = app.lookup("dmSearch");
//    voDsMap.setValue( "SRVC_YR",   vsYear);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);    
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;
    var voDsMap = app.lookup("dmSearch");
    
    var cbx = app.lookup("cbx1");
    if (cbx.value) {
        voDsMap.setValue("PIC_INST_NO", instNo);
        voDsMap.setValue("PIC_INST_YN", "Y"); 
    } else {
        voDsMap.setValue("PIC_INST_NO", instNo);
        voDsMap.setValue("PIC_INST_YN", "N");
    }
}

function checkCbxValue() {
    var cbx = app.lookup("cbx2");
    var voDsMap = app.lookup("dmSearch");
    var sipbInstNm = app.lookup("sipb_CONSTT_INST_NO"); // 자원제공주체명 
    
    if (cbx.value) { //true
        voDsMap.setValue("RSFR_INST_NO", instNo);
        voDsMap.setValue("RSFR_INST_NM", instNm);
        voDsMap.setValue("RSFR_INST_YN", "Y");
        sipbInstNm.readOnly = true;
    } else {
        voDsMap.setValue("RSFR_INST_NO", "");
        voDsMap.setValue("RSFR_INST_NM", "");
        voDsMap.setValue("RSFR_INST_YN", "N");                
        sipbInstNm.readOnly = false;
    }
    
    app.lookup("grp2").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx2ValueChange(e){
    var cbx2 = e.control;
    
    checkCbxValue();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange3(e){
    var cbx1 = e.control;
    
}
