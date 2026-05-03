/************************************************
 * @파일명 : srvcResrceInsert.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 12:25:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

var vsSysMenuNo = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);                         // 오늘일자
var vsToday     = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsYear      = moment().subtract(0, "months").format("YYYY");     // 오늘일자(YYYY)

//사용자정보 설정
var userId       = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm       = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwk    = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");
var sInstNm      = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];
var sinstNo         = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호

var msCrudType  = "READ"; // step에 따른 탭 상태
var bDupChkFlag = false;

var moPgmVisibleRowIdx = {
    "def": [0, 1, 2, 3, 4], // 기본 visible 처리 row
    "01": [1, 4], // 현금
    "02": [0, 4], // 현물
    "03": [1, 4], // 바우처
    "04": [1, 4], // 프로그램
    "05": [3, 4], // 자원봉사
    "06": [4], // 시설입소
    "07": [1, 4] // 대여/감면
};
var moPgmVisibleRowIdx_U09 = {  // 2022.11.18 최두일 - 이충수매니저 요청사항(교육프로그램일 경우 "2"추가)
    "def": [0, 1, 2, 3, 4, 5, 6, 7, 8], // 기본 visible 처리 row
    "01": [0, 2, 8],    // 현금
    "02": [1, 2, 8],    // 현물
    "03": [3, 4, 8],    // 바우처
    "04": [4, 6, 8], // 프로그램 - 2022.11.18 최두일. "2"추가
    "05": [5, 8],    // 자원봉사
    "06": [6, 8],       // 시설입소
    "07": [7, 8]     // 대여/감면
};

var msRequestType = null;
//=================================================================================
// [Function]
//=================================================================================     

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus) {

     app.lookup("dsDetail")     .clear(); // 클리어해야 신규저장 후 조회
     app.lookup("dsProgrmList") .clear();
     app.lookup("dsSchdlList")  .clear();
     app.lookup("dsInstrList")  .clear();
     app.lookup("dsPicList")    .clear();
     app.lookup("dsChgHstrList").clear();
     app.lookup("dsEntscList")  .clear();    

    //조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess) {
        if (pbSuccess) {

            // 조회 시 승인구분코드 = 승인("2") or 반려("3") 인 경우만 승인/반려 사유 컨트롤 보이는 조건
            if (util.Control.getValue(app, "cmb3") == "2" || util.Control.getValue(app, "cmb3") == "3") {
                util.Control.setVisible(app, true, "opt19");
            } else {
                util.Control.setVisible(app, false, "opt19");
            }

            var vsSrvcTypeCd = util.DataSet.getValue(app, "dsDetail", 0, "SRVC_TYPE_SE_CD");
            var vsDpsitrNmOrg    = util.DataSet.getValue(app, "dsDetail", 0, "DPSITR_NM");
            var vsDpsitrTelnoOrg = util.DataSet.getValue(app, "dsDetail", 0, "DPSITR_TELNO");
            var vsRsfrInstNoOrg  = util.DataSet.getValue(app, "dsDetail", 0, "RSFR_INST_NO");
            var vsRsfrInstNmOrg  = util.DataSet.getValue(app, "dsDetail", 0, "RSFR_INST_NM");
            var vsRjctCsCnOrg    = util.DataSet.getValue(app, "dsDetail", 0, "APRV_RJCT_CS_CN");

            app.lookup("dsDetail").setValue(0, "DPSITR_NM_ORG"      , vsDpsitrNmOrg); // 기탁자명
            app.lookup("dsDetail").setValue(0, "DPSITR_TELNO_ORG"   , vsDpsitrTelnoOrg); // 기탁자전화번호
            app.lookup("dsDetail").setValue(0, "RSFR_INST_NO_ORG"   , vsRsfrInstNoOrg); // 자원제공주체번호
            app.lookup("dsDetail").setValue(0, "RSFR_INST_NM_ORG"   , vsRsfrInstNmOrg); // 자원제공주체명
            app.lookup("dsDetail").setValue(0, "APRV_RJCT_CS_CN_ORG", vsRjctCsCnOrg); // 반려사유내용
            selectSrvType(vsSrvcTypeCd);
            
            util.Control.redraw(app, "grpData");

            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            /* @TODO 보건복지부자원제공시스템구분코드 셋팅 청소년안전망*/
            app.lookup("dsDetail").setValue(0, "MOHW_RSFR_SYS_SE_CD", "066");
            
            setTimeout(function(){
                var _n = app.lookup('dsPicList').getRowCount();
                /*5. 자원제공서비스
                  ==> 이주배경, 내일이룸일 경우 담당자목록 기준으로 해당 담당자 소속기관 및 상위기관만 첨부파일 행이 보이게 해주세요.*/
                var _stat1 = false;
                var _stat2 = false;
                for(var i=0; i<_n ; i++){
                    var _o = app.lookup('dsPicList').getRowData(i);
                    if(_o.UNT_TASKWK_SE_CD == 'U09' || _o.UNT_TASKWK_SE_CD == 'U10'){
                        _stat1 = true;
                        if(_o.PIC_INST_NO == sinstNo || _o.UP_INST_NO == sinstNo){
                            _stat2 = true;
                            break;
                        }
                    }
                } 
                if(_stat1){
                     app.lookup("grpDefForm").getLayout().setRowVisible(6, _stat2);
                }
                
            }, 500);

        }
    });
}


/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {

    fn_callCommCd(); // 공통코드 조회  (subOnload 호출)

    if (psType == "READ") {

        msCrudType = "READ";
    
        app.lookup("grpTrpr").getLayout().setColumnVisible(1, false);
        util.Control.setReadOnly(app, true, ["grpData"]);
//        util.Control.setVisible(app, false, ["btnSave", "btnDelete", "btnRestore"]); // 저장, 삭제, 취소
//        util.Control.setVisible(app, true, ["btnUpdate", "btnClose"]); // 수정
        
    } else {

        if (psType == "CREATE") {

            msCrudType = "CREATE";

            // 데이터셋 클리어
            app.lookup("dsDetail").clear(); // 상세정보

            app.lookup("dsProgrmList") .clear(); // 프로그램목록
            app.lookup("dsSchdlList")  .clear(); // 강의목록
            app.lookup("dsInstrList")  .clear(); // 강사목록
            app.lookup("dsPicList")    .clear(); // 담당자목록
            app.lookup("dsChgHstrList").clear(); // 변경이력
            app.lookup("dsEntscList")  .clear(); // 입교일정

            app.lookup("dsDetail").insertRow(0);
            app.lookup("dsDetail").setValue(0, "GR_TRGT_SRVC_YN", "N");     // 집단대상서비스여부
            app.lookup("dsDetail").setValue(0, "OTM_YN"         , "N");     // 일회성여부
            app.lookup("dsDetail").setValue(0, "USE_YN"         , "Y");     // 사용여부
            app.lookup("dsDetail").setValue(0, "PVSN_BGNG_YMD"  , vsToday); // 제공시작일자
            app.lookup("dsDetail").setValue(0, "PVSN_END_YMD"   , vsToday); // 제공종료일자
//            app.lookup("dsDetail").setValue(0, "DPSITR_ANYM_YN" , "N");     // 기탁자익명여부

            util.Control.reset(app, ["ipb6", "ipb7"]);
            util.Control.setReadOnly(app, false, "csiRsfrInstNo");
            util.Control.setReadOnly(app, true, ["ipb6", "ipb7"]);
            app.lookup("cmbServiceType").selectItem(5); //시설입소(Default)

            // 입교일정
            app.lookup("rdb8").selectItem(0);     // 과정표시여부 예
            app.lookup("rdb9").selectItem(0);     // 과정표시여부 예
            app.lookup("rdb7").selectItem(0);     // 성별구분코드
            app.lookup("cmb7").selectItem(0);     // 명칭

            if(untTaskwk == "U07"){
                app.lookup("rdb6").selectItem(0); // 디딤/드림에 따른 일정
            } else if (untTaskwk == "U08") {
                app.lookup("rdb5").selectItem(0);
            }
            app.lookup("dsDetail").setValue(0, "APRV_STTS_SE_CD", "1"); // 승인상태구분코드 (1.요청)

//            util.Control.setVisible(app, true, ["btnSave", "btnClose"]); // 저장
//            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]); // 수정, 삭제, 취소

            // 담당자에 사용자 정보 셋팅
            var objDs = app.lookup("dsPicList");
            var nRow = objDs.insertRow(0);

            objDs.setValue(0, "PIC_NO"             , util.Auth.getUserInfo(app, "ENFSN_NO"));
            objDs.setValue(0, "PIC_NO_ORD"         , util.Auth.getUserInfo(app, "ENFSN_NO"));
            objDs.setValue(0, "PIC_NM"             , util.Auth.getUserInfo(app, "USER_NM"));
            objDs.setValue(0, "PCHPRS_YN"          , "Y");
            objDs.setValue(0, "PCHPRS_DSGN_YMD"    , vsToday);    // 지정일자는 오늘
            objDs.setValue(0, "PIC_DSGN_YMD"       , vsToday);    // 지정일자는 오늘
            objDs.setValue(0, "PCHPRS_CNCLTN_YMD"  , "99991231"); // 해지일자는 임의로 설정
            objDs.setValue(0, "PIC_CNCLTN_PRCS_YMD", "99991231"); // 해지일자는 임의로 설정
            objDs.setValue(0, "PIC_INST_NO"        , util.Auth.getUserInfo(app, "INST_NO"));
            objDs.setValue(0, "PIC_INST_NM"        , sInstNm);    // 담당자기관명
            
        } else if (psType == "UPDATE") {

            msCrudType = "UPDATE";

//            util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btnClose"]); // 저장, 취소, 닫기
//            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]); // 수정, 삭제
            util.Control.setReadOnly(app, true, "cmbServiceType"); //Update시 서비스유형은 고정
            util.Control.setReadOnly(app, false, "ipb6"); //Update시 기탁자명 수정
            util.Control.setValue(app, "cmb3", "1"); // 수정시 승인구분 -> 요청으로 변경   
            
            /* 서비스유형*/
            /* 기탁자성명 (익명)*/
            var sDpsitrAnymYn = app.lookup("cbx1").value;
            if("Y" == sDpsitrAnymYn){
                util.Control.setEnable(app, false, ["ipb5", "cmnDpsitrTelno"]);
            } 
            /* 본인부담금여부*/
            var sMeAlotmYn = app.lookup("cbx2").value;
            if("Y" == sDpsitrAnymYn){
                util.Control.setEnable(app, false, ["nbe4"]);
            } 
        }
        
        app.lookup("grpTrpr").getLayout().setColumnVisible(1, true);
        util.Control.setReadOnly(app, false, ["grpData"]);
    }

    util.Control.redraw(app, "grpData");
    onCmbServiceTypeSelectionChange();
}

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }
        
    for(var i=0; i<app.lookup("dsCommParam").getRowCount(); i++) {
        var sCmmnsId = app.lookup("dsCommParam").getValue(i, "CMMNS_ID");
        if(sCmmnsId == "SRVC_TYPE_SE_CD") {
//            console.log("sCmmnsId : " + sCmmnsId);
            app.lookup("dsCommParam").setValue(i, "UNIT_CODE", untTaskwk)
        }

        if(sCmmnsId == "SRVC_TYPE_SE_CD") {
//            console.log("UNIT_CODE : " + app.lookup("dsCommParam").getValue(i, "UNIT_CODE"));
        }
    }

    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {

            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 상세화면의 정보를 구성한다.
 * @param {"CREATE" | "READ"} psType CRUD Type
 * @param {Object} poInitValue 조회용 initVlaue
 */
function setDtlInfo(psType, poInitValue) {

    // 자원프로그램조회 초기화
    var vodsProgrmList = app.lookup("dsProgrmList");
    vodsProgrmList.clearData();

    // 자원프로그램 상세일정 초기화
    var voDsSchdlList = app.lookup("dsSchdlList");
    voDsSchdlList.clearData();

    // 자원담당자조회 초기화
    var voDsPicList = app.lookup("dsPicList");
    voDsPicList.clearData();

    // 자원변경이력 초기화
    var voDsChgHstrList = app.lookup("dsChgHstrList");
    voDsChgHstrList.clearData();

    if (psType == "CREATE") {
        // 신규행 삽입
//        vodsProgrmList.insertRow(0);

        // 콤보박스 초기값 설정
//        app.lookup("cmbServiceType").selectItem(0); // 서비스 유형
        
    } else if (psType == "READ") {
        if (!ValueUtil.isNull(poInitValue)) {
            util.DataMap.setValue(app, "dmSearch", "RESRCE_NO", poInitValue["RESRCE_NO"]);

            // 자원번호 key값으로 데이터 재조회
            doDetail();
        }
    }

    // 취소, 저장 동작시 화면관리를 위한 요청타입 멤버변수 등록
    msRequestType = psType;

    fn_setDtlCrud(psType);
}
exports.setDtlInfo = setDtlInfo;

/**
 * 서비스 유형 값에 따라 동적 화면 구성처리
 * @param {String} psSeltVal 서비스 유형 콤보 value 
 */
function selectSrvType(psSeltVal) {

    if (ValueUtil.isNull(psSeltVal)) return false;

    var vcGrpDefFormLot = app.lookup("grpDefForm3").getLayout();
    
//    if(untTaskwk == "U09") {
//        // Row Visible 초기화
//        moPgmVisibleRowIdx_U09.def.forEach(function(idx) {
//            vcGrpDefFormLot.setRowVisible(idx, false);
//        });
//    
//        // 서비스 유형에 따라 Row Visible 처리
//        moPgmVisibleRowIdx_U09[psSeltVal].forEach(function(idx) {
//            vcGrpDefFormLot.setRowVisible(idx, true);
//        });
//        
//    } else {
//        // Row Visible 초기화
//        moPgmVisibleRowIdx.def.forEach(function(idx) {
//            vcGrpDefFormLot.setRowVisible(idx, false);
//        });
//    
//        // 서비스 유형에 따라 Row Visible 처리
//        moPgmVisibleRowIdx[psSeltVal].forEach(function(idx) {
//            vcGrpDefFormLot.setRowVisible(idx, true);
//        });
//    }

        // Row Visible 초기화
        moPgmVisibleRowIdx_U09.def.forEach(function(idx) {
            vcGrpDefFormLot.setRowVisible(idx, false);
        });
//        console.log(psSeltVal);
        // 서비스 유형에 따라 Row Visible 처리
        moPgmVisibleRowIdx_U09[psSeltVal].forEach(function(idx) {
            vcGrpDefFormLot.setRowVisible(idx, true);
        });

    // 서비스 유형이 프로그램일 경우
    if (psSeltVal == "04") {
        var dsDetail = app.lookup("dsDetail");
        util.Tab.setVisibleTabItem(app, "tabPgm", 1, true);
        util.Tab.setSelectedTabItemById(app, "tabPgm", 1);
        util.Control.setVisible(app, true, "grpTabRoot1"); // 하위 프로그램 탭폴더 표시

        if(untTaskwk == "U07" || untTaskwk == "U08" || untTaskwk == "U09" || untTaskwk == "U10"){
            util.Control.setVisible(app, true, "grpCont2");
        } else {
            util.Control.setVisible(app, false, "grpCont2");
        }

        app.lookup("dmSearch").clear(); // 상세정보
        app.lookup("dmSearch").setValue("RESRCE_NO", util.DataSet.getValue(app, "dsDetail", 0, "RESRCE_NO"));

        //조회
        util.Submit.send(app, "subResrceProgrm", function(pbSuccess) {
            if (pbSuccess) {
                var nRowCnt = util.Grid.getRowCount(app, "grdProgMainList");
                
                if (nRowCnt > 0) {
                    app.lookup("dmSearch").setValue("RESRCE_NO", app.lookup("dsProgrmList").getValue(0, "RESRCE_NO"));
                    app.lookup("dmSearch").setValue("PROGRM_NO", app.lookup("dsProgrmList").getValue(0, "PROGRM_NO"));
                    app.lookup("grdProgMainList").selectRows(0);
                    app.lookup("dsSchdlList").clear(); // 강의목록

                    util.Submit.send(app, "subResrceProgrmSchdl", function(pbSuccess) {
                        if (pbSuccess) {
                            var nDtlRowCnt = util.Grid.getRowCount(app, "grdProgDtlList");

                            if (nDtlRowCnt > 0) {
                                app.lookup("dmSearch").setValue("RESRCE_NO", app.lookup("dsSchdlList").getValue(0, "RESRCE_NO"));
                                app.lookup("dmSearch").setValue("PROGRM_NO", app.lookup("dsSchdlList").getValue(0, "PROGRM_NO"));
                                app.lookup("dmSearch").setValue("LCTRE_SN", app.lookup("dsSchdlList").getValue(0, "LCTRE_SN"));
                                app.lookup("grdProgDtlList").selectRows(0);
                                app.lookup("dsInstrList").clear(); // 강사목록

                                util.Submit.send(app, "subResrceProgrmInstr", function(pbSuccess) {
                                util.Control.redraw(app, "grpData");

                                });
                            }
                        }
                    });
                }
            }
        });
    } else {
        util.Tab.setVisibleTabItem(app, "tabPgm", 1, false);
        util.Tab.setSelectedTabItemById(app, "tabPgm", 2);
        util.Control.setVisible(app, false, "grpTabRoot1");
        util.Control.setEnable(app, true, "grpServiceDiv");
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 2022-06-28 YOO.CHI.HOON
    // Load 이벤트에 넣으면 깜빡임 - 않보이기 위해 화면 구성 랜더링시  조건 추가 
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        var type          = voInitValue["TYPE"];
        var sResrceNo     = voInitValue["RESRCE_NO"];
        var sSrvcTypeSeCd = voInitValue["SRVC_TYPE_SE_CD"];
        var sHstrRegDt    = voInitValue["HSTR_REG_DT"];
        
        if (type == "READ" || type == "READ_ONLY") {
        
        app.lookup("dmSearch").setValue("RESRCE_NO", sResrceNo);
        app.lookup("dmSearch").setValue("HSTR_REG_DT", sHstrRegDt);
        
        console.log(sResrceNo);
        console.log(sHstrRegDt);
        console.log(sSrvcTypeSeCd);  

        // 상세조회
        doDetail();            
            
        fn_setDtlCrud(type);
            
        }
    }    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

    //    util.Control.reset(app, "cmbServiceType");

    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            
            var gtdFomLot = app.lookup("grpDefForm").getLayout();
            
            if(untTaskwk == "U09")  {
                
                gtdFomLot.setRowVisible(4, true);
                
                util.Control.setVisible(app, true, "opt29"); 
                util.Control.setVisible(app, true, "cmb8");    
            } else{
                util.Control.setVisible(app, false, "opt29"); 
                util.Control.setVisible(app, false, "cmb8");                
            }
            //응용3팀만 서비스실행사업 사용 2022.11.29
            if(untTaskwk == "U07" || untTaskwk == "U08" || untTaskwk == "U09" || untTaskwk == "U10")  {
                
                gtdFomLot.setRowVisible(4, true);
                
                util.Control.setEnable(app, true, "opt3"); 
                util.Control.setEnable(app, true, "comSearchInput1");
            } else{
                util.Control.setEnable(app, false, "opt3"); 
                util.Control.setEnable(app, false, "comSearchInput1");          
            }
            
            /* 2022-12-26 보건복지부 자원제공시스템 구분코드 (청소년안전망 : 006 default 셋팅)*/
            if(msCrudType == "CREATE"){
                util.Control.setValue(app, "cmb_MohwRsfrSysSeCd", "066");              
            }
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");
        }
        
        fn_setDtlCrud("READ");        
    });
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {

    fn_setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick( /* cpr.events.CMouseEvent */ e) {

    if (msRequestType == "CREATE") {
        fn_setDtlCrud("READ");
    } else {
        fn_setDtlCrud("READ");
    }
//    util.DataSet.revertRow(app, "(dsDetail)", 0)
//    util.DataSet.revertRow(app, "dsPicList", 0)
//    util.DataSet.revertRow(app, "dsChgHstrList", 0)
      app.lookup("dsDetail").revert();
      app.lookup("dsPicList").revert();
      app.lookup("dsChgHstrList").revert();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbServiceTypeSelectionChange(e) {

    var vsSeltVal = app.lookup("cmbServiceType").value;
    selectSrvType(vsSeltVal);
    
    /* 서비스유형 변경시 이전 컨트롤 초기화*/
    if(msCrudType == "CREATE" || msCrudType == "UPDATE"){
        var list = [];
        app.lookup("grpDefForm3").getAllRecursiveChildren().forEach(function(each, idx){
        	if(each.type == 'combobox' || each.type == 'inputbox' || each.type == 'numbereditor' || each.type == 'udc.cmn.cmnTelNo' || each.type == 'udc.cmn.cmnAutoHeightTextArea'){
        	    list.push(each);
        	}
        });
        for(var i = 0; i < list.length; i++){
            var controlId = list[i].id;
            app.lookup(controlId).value = "";
        }
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {

    var statChk = app.lookup("cmbServiceType").value;
    var cmbSvcLv1 = app.lookup("cmbSvcLv1").value;

    if (statChk == "04") {
        if (app.lookup("grdProgMainList").getRowCount() > 0) {
            // 프로그램목록 내 컬럼 유효성 체크
            if (!util.validate(app, "grdProgMainList")) return false;

            if (app.lookup("grdProgDtlList").getRowCount() > 0) {
                // 강의목록 내 컬럼 유효성 체크
                if (!util.validate(app, "grdProgDtlList")) return false;
                if (app.lookup("grdInstrList").getRowCount() > 0) {
                    var vnPchprsCnt = 0;
                    // 강사목록 내 컬럼 유효성 체크
                    if (!util.validate(app, "grdInstrList")) return false;

                    var dsSchdlList = app.lookup("dsSchdlList");
                    var dsInstrList = app.lookup("dsInstrList");

                    for(var i = 0; i < dsSchdlList.getUnfilteredRowCount(); i++) {
                        var schdlResrceNo = dsSchdlList.getUnfilteredRowDatas()[i].RESRCE_NO;
                        var schdlProgrmNo = dsSchdlList.getUnfilteredRowDatas()[i].PROGRM_NO;
                        var schdlLctreSn  = dsSchdlList.getUnfilteredRowDatas()[i].LCTRE_SN;
                        var strTime       = dsSchdlList.getUnfilteredRowDatas()[i].PROGRM_BGNG_HR;
                        var endTime       = dsSchdlList.getUnfilteredRowDatas()[i].PROGRM_END_HR;
//                        console.log("strTime:::" + strTime);
//                        console.log("endTime:::" + endTime);

                        if(ValueUtil.isNull(strTime) || ValueUtil.isNull(endTime)) {
                            util.Msg.alert(app, "시간표 항목을 입력해 주십시오.");
                            return false;
                        }
                            
                        vnPchprsCnt = 0;

                        for(var j = 0; j < dsInstrList.getUnfilteredRowDatas().length; j++) {
                            var instrResrceNo = dsInstrList.getUnfilteredRowDatas()[j].RESRCE_NO;
                            var instrProgrmNo = dsInstrList.getUnfilteredRowDatas()[j].PROGRM_NO;
                            var instrLctreSn  = dsInstrList.getUnfilteredRowDatas()[j].LCTRE_SN;

                            if(schdlResrceNo == instrResrceNo && schdlProgrmNo == instrProgrmNo && schdlLctreSn == instrLctreSn) {
                                var cnkYn = dsInstrList.getUnfilteredRowDatas()[j].PCHPRS_YN;
                                if (cnkYn == "Y" && dsInstrList.getRowState(j) != cpr.data.tabledata.RowState.DELETED) vnPchprsCnt++;
                            }
                        }
                        if (vnPchprsCnt == 0) {
                            util.Msg.alert(app, "주담당자를 지정해 주십시오.");
                            return false;
                        }
                        if (vnPchprsCnt > 1) {
                            util.Msg.alert(app, "주담당자는 한명만 지정할수 있습니다."); //강사 주담당자 1명
                            return false;
                        }
                    }
                } else {
                    util.Msg.alert(app, "강사를 입력해 주십시오.");
                    return false;
                }
            }
        }
    } else {
        if (statChk !== "04") {
            if(ValueUtil.isNull(cmbSvcLv1)) {
            util.Msg.alert(app, "자원제공서비스 대분류는 필수 입력 항목입니다.");
            return false;
        }   
     }
  }

    // 하위(중분류) 콤보값 존재 할 경우 메세지
    var cmbSvcLv1 = app.lookup("cmbSvcLv1");
    var vaNewSelt1 = app.lookup("cmbSvcLv1").value;
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");

    var bFlag = false;
    for(var i=0; i<dsSrvcResrceMlsfcSeCd.getRowCount(); i++) {
        if(dsSrvcResrceMlsfcSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,2) == vaNewSelt1) {
            bFlag = true;
            break;            
        }        
    }
    var cmbSvcLv2 = app.lookup("cmbSvcLv2");

    if (bFlag){
        if(app.lookup("cmbSvcLv2").getSelection() == null || app.lookup("cmbSvcLv2").getSelection() == "") {
            util.Msg.alert(app, "자원제공서비스 중분류를 선택해 주십시오.");
            return false;            
        }        
    }

    // 하위(소분류) 콤보값 존재 할 경우 메세지
    var cmbSvcLv2 = app.lookup("cmbSvcLv2");
    var vaNewSelt2 = app.lookup("cmbSvcLv2").value;
    var dsSrvcResrceSclasSeCd = app.lookup("dsSrvcResrceSclasSeCd");

    var bFlag = false;
    for(var i=0; i<dsSrvcResrceSclasSeCd.getRowCount(); i++) {
        if(dsSrvcResrceSclasSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,4) == vaNewSelt2) {
            bFlag = true;
            break;            
        }        
    }
    var cmbSvcLv2 = app.lookup("cmbSvcLv3");

    if (bFlag){
        if(app.lookup("cmbSvcLv3").getSelection() == null || app.lookup("cmbSvcLv3").getSelection() == "") {
            util.Msg.alert(app, "자원제공서비스 소분류를 선택해 주십시오.");
            return false;            
        }        
    }    

    // 하위(세부분류) 콤보값 존재 할 경우 메세지
    var cmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vaNewSelt3 = app.lookup("cmbSvcLv3").value;
    var dsSrvcResrceDtlSeCd = app.lookup("dsSrvcResrceDtlSeCd");

    var bFlag = false;
    for(var i=0; i<dsSrvcResrceDtlSeCd.getRowCount(); i++) {
        if(dsSrvcResrceDtlSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,6) == vaNewSelt3) {
            bFlag = true;
            break;            
        }        
    }
    var cmbSvcLv2 = app.lookup("cmbSvcLv4");

    if (bFlag){
        if(app.lookup("cmbSvcLv4").getSelection() == null || app.lookup("cmbSvcLv4").getSelection() == "") {
            util.Msg.alert(app, "자원제공서비스 세부분류를 선택해 주십시오.");
            return false;            
        }        
    }

    // 하위(중분류) 그리드콤보값 존재 할 경우 메세지
    var cmbGrdSvcLv1 = app.lookup("cmbGrdSvcLv1");
    var vaNewSelt1 = app.lookup("cmbGrdSvcLv1").value;
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");

    var bFlag = false;
    for(var i=0; i<dsSrvcResrceMlsfcSeCd.getRowCount(); i++) {
        if(dsSrvcResrceMlsfcSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,2) == vaNewSelt1) {
            bFlag = true;
            break;            
        }        
    }
    var cmbSvcLv2 = app.lookup("cmbGrdSvcLv2");

    if (bFlag){
        if(app.lookup("cmbGrdSvcLv2").getSelection() == null || app.lookup("cmbGrdSvcLv2").getSelection() == "") {
            util.Msg.alert(app, "자원제공서비스 중분류를 선택해 주십시오.");
            return false;            
        }        
    }

    // 하위(소분류) 그리드콤보값 존재 할 경우 메세지
    var cmbGrdSvcLv2 = app.lookup("cmbGrdSvcLv2");
    var vaNewSelt2 = app.lookup("cmbGrdSvcLv2").value;
    var dsSrvcResrceSclasSeCd = app.lookup("dsSrvcResrceSclasSeCd");

    var bFlag = false;
    for(var i=0; i<dsSrvcResrceSclasSeCd.getRowCount(); i++) {
        if(dsSrvcResrceSclasSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,4) == vaNewSelt2) {
            bFlag = true;
            break;            
        }        
    }
    var cmbSvcLv2 = app.lookup("cmbGrdSvcLv3");

    if (bFlag){
        if(app.lookup("cmbGrdSvcLv3").getSelection() == null || app.lookup("cmbGrdSvcLv3").getSelection() == "") {
            util.Msg.alert(app, "자원제공서비스 소분류를 선택해 주십시오.");
            return false;            
        }        
    }    

    // 하위(세부분류) 그리드콤보값 존재 할 경우 메세지
    var cmbGrdSvcLv3 = app.lookup("cmbGrdSvcLv3");
    var vaNewSelt3 = app.lookup("cmbGrdSvcLv3").value;
    var dsSrvcResrceDtlSeCd = app.lookup("dsSrvcResrceDtlSeCd");

    var bFlag = false;
    for(var i=0; i<dsSrvcResrceDtlSeCd.getRowCount(); i++) {
        if(dsSrvcResrceDtlSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,6) == vaNewSelt3) {
            bFlag = true;
            break;            
        }        
    }
    var cmbSvcLv2 = app.lookup("cmbGrdSvcLv4");

    if (bFlag){
        if(app.lookup("cmbGrdSvcLv4").getSelection() == null || app.lookup("cmbGrdSvcLv4").getSelection() == "") {
            util.Msg.alert(app, "자원제공서비스 세부분류를 선택해 주십시오.");
            return false;            
        }
    }
    
    // 담당자 지정일 / 주강사종료일
    var rowIdx = app.lookup("grdList").getSelectedRowIndex();
    var PicDsgnYmd       = app.lookup("grdList").getCellValue(rowIdx, 6); //담당지정일자
    var PicCncltnYmd     = app.lookup("grdList").getCellValue(rowIdx, 7); //담당해지일자
    var PchprsDsgnYmd    = app.lookup("grdList").getCellValue(rowIdx, 9); //주담당지정일자
    var PchprsCncltnYmd  = app.lookup("grdList").getCellValue(rowIdx, 10); //주담당해지일자
    var PchprsYn         = app.lookup("grdList").getCellValue(rowIdx, 8); //주담당자여부
    
    if(PchprsYn == "Y"){
        
        if(PicDsgnYmd =="" || PicDsgnYmd == null){
            util.Msg.alert(app, "담당지정일자를 입력해 주십시오.");
            return false;
        }
        // 담당지정일자 < 주담당지정일자 , 담당해지일자 > 주담당해지일자 조건설정 - 담당지정일자필수
        if((!PicDsgnYmd == "" || !PicDsgnYmd == null) && (PicDsgnYmd > PchprsDsgnYmd)){
            util.Msg.alert(app, "주담당지정일자는 담당지정일자보다 커야 합니다.", null, function(){
            }, "담당지정일자");
            return false;
        }
        if((!PicCncltnYmd == "" || !PicCncltnYmd == null) && (PchprsCncltnYmd > PicCncltnYmd)){
            util.Msg.alert(app, "주담당해지일자는 담당해지일자보다 작아야 합니다.", null, function(){
            }, "담당지정일자");
            return false;
        }
//        if(PicDsgnYmd > PicCncltnYmd){
//            util.Msg.alert(app, "담당지정일자는 담당해지일자보다 작아야 합니다.", null, function(){
//            }, "주담당지정일자");
//            return false;
//        }
        if(PchprsDsgnYmd > PchprsCncltnYmd){
            util.Msg.alert(app, "주담당지정일자는 주담당해지일자보다 작아야 합니다.", null, function(){
            }, "주담당지정일자");
            return false;
        }    
    } else {
        if(PicDsgnYmd > PicCncltnYmd){
            util.Msg.alert(app, "담당해지일자는 담당지정일자보다 커야 합니다.", null, function(){
            }, "주담당지정일자");
            return false;
        }                   
    }
    
    // 미지원, 삭제 확인 추가
    var bFlag = true;
    var sMsg  = "";
    
    var comList = AppUtil.getComponentList(app, "grpData", "combobox");
    for(var i=0; i<comList.length; i++) {
        var comObj = comList[i];
        var sText  = comObj.text;
        
         if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
             bFlag = false;
             
             var sFiledLabel = comObj.fieldLabel;
             
             if(ValueUtil.isNull(sMsg)) {
                 sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                 
             } else {
                 sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
             }
         }
         
     }
     if(!bFlag) {
         util.Msg.alert(app, sMsg);
         return false;
     }

    doSave(); 
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {

    if (e.property == "type") {

        if (e.newValue == "READ") {

            fn_setDtlCrud("READ");

        } else if (e.newValue == "CREATE") {
            
        fn_setDtlCrud("CREATE");

        }
    } else if (e.property == "data") {

        app.lookup("dmSearch").build(e.newValue);

        // 발굴목록(부모) 화면에서 파라메터 넘겨준 갓 셋팅(DSCSN_NO => ERYY_DSCSN_NO)
        var vcResrceNo = app.lookup("dmSearch").getValue("RESRCE_NO");
        app.lookup("dmSearch").setValue("RESRCE_NO", vcResrceNo);

        // 상세조회
        doDetail();
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onSipb_ACTVT_TRGT_RGN_SGG_CDSearch(e) {

    var sipb_ACTVT_TRGT_RGN_SGG_CD = e.control;
    var detailUrl = "app/itgcm/bizcmmns/popup/sggInqPop";
    var detailTitle = "활동대상지역 조회";
    
    var vsCtpvCd = "";

    if (!ValueUtil.isNull(app.lookup("dsDetail").getValue(0, "RESRCE_RGN_SGG_CD"))) {
        vsCtpvCd = app.lookup("dsDetail").getValue(0, "RESRCE_RGN_SGG_CD").substring(0, 2); // 시도코드
    } 
//    var vsSggNm = app.lookup("dsDetail").getValue(0, "RESRCE_RGN_SGG_NM"); // 자원지역시군구명
    var vsSggCd = app.lookup("dsDetail").getValue(0, "RESRCE_RGN_SGG_CD"); // 자원지역시군구코드
    var voInitValue = {
        "CTPV_CD": vsCtpvCd,
//        "SGG_NM": vsSggNm,
        "SGG_CD": vsSggCd
    };

    util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (!ValueUtil.isNull(voReturnVal)) {

            app.lookup("dsDetail").setValue(0, "RESRCE_RGN_SGG_CD", voReturnVal["SGG_CD"]); // 자원지역지역시군구코드
            app.lookup("dsDetail").setValue(0, "RESRCE_RGN_SGG_NM", voReturnVal["CTPV_NM"] + " " + voReturnVal["SGG_NM"]); // 자원지역시군구명
            util.Control.redraw(app, "grpData");
        }
    }, voInitValue);
}

//@TODO 기존 기탁자여부 라디오버튼
/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb3SelectionChange(e) {

    var rdb3 = e.control;
    var VoRdb3 = rdb3.value; // 기탁자 여부 선택값

    var VoDpsitrNmOrg = util.DataSet.getValue(app, "dsDetail", 0, "DPSITR_NM_ORG"); //기탁자명 복사
    var VoDpsitrTelnoOrg = util.DataSet.getValue(app, "dsDetail", 0, "DPSITR_TELNO_ORG"); //기탁자 전화번호 복사
    var VoRsfrInstNoOrg = util.DataSet.getValue(app, "dsDetail", 0, "RSFR_INST_NO_ORG"); //자원제공주체번호 복사
    var VoRsfrInstNmOrg = util.DataSet.getValue(app, "dsDetail", 0, "RSFR_INST_NM_ORG"); //자원제공주체명 복사

    if (VoRdb3 == "Y") {

        app.lookup("dsDetail").setValue(0, "DPSITR_NM", VoDpsitrNmOrg); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ORG", VoDpsitrNmOrg); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ENCPT", VoDpsitrNmOrg); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_TELNO", VoDpsitrTelnoOrg); // 기탁자전화번호

        app.lookup("dsDetail").setValue(0, "RSFR_INST_NO", VoRsfrInstNoOrg); // 자원제공주체번호
        app.lookup("dsDetail").setValue(0, "RSFR_INST_NM", VoRsfrInstNmOrg); // 자원제공주체명

        util.Control.setReadOnly(app, false, ["ipb6", "ipb7"]);

    } else {

        app.lookup("dsDetail").setValue(0, "DPSITR_NM", ""); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ORG", ""); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ENCPT", ""); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_TELNO", ""); // 기탁자전화번호

        app.lookup("dsDetail").setValue(0, "RSFR_INST_NO", VoRsfrInstNoOrg); // 자원제공주체번호
        app.lookup("dsDetail").setValue(0, "RSFR_INST_NM", VoRsfrInstNmOrg); // 자원제공주체명

        util.Control.reset(app, ["ipb6", "ipb7"]);
        util.Control.setReadOnly(app, false, "csiRsfrInstNo");
        util.Control.setReadOnly(app, true, ["ipb6", "ipb7"]); 
    }
    app.lookup("grpDefForm").redraw();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onCsiRsfrInstNoSearch(e){

    var csiRsfrInstNo = e.control;
    
//    var initValue = app.lookup("dsDetail");
//    initValue.setValue("LINK_UNT_TASKWK_SE_CD", untTaskwk);
//    var detailUrl      = "app/itgcms/syscmmn/popup/OrganizationView";
    var detailUrl      = "app/itgcms/syscmmn/popup/ResrceOrganizationView";
    var detailTitle    = "자원제공주체 조회"; //자원에서 기관조회 팝업 오픈시 타이틀 변경
    var vsInstTypeSeCd  = "";              // 기관유형구분
    var vsInstNm        = app.lookup("dsDetail").getValue(0,"RSFR_INST_NM");    // 자원제공주체명
    var voInitValue     = {"INST_TYPE_SE_CD" : vsInstTypeSeCd
                          ,"LINK_UNT_TASKWK_SE_CD" : untTaskwk
                          ,"INST_NM"         : vsInstNm};
                          

    util.Dialog.open(app, detailUrl, detailTitle, 1200, 600, function(e) {
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            app.lookup("dsDetail").setValue(0,"RSFR_INST_NO", voReturnVal.getValue("INST_NO"));   // 자원제공주체번호
            app.lookup("dsDetail").setValue(0,"RSFR_INST_NM", voReturnVal.getValue("INST_NM"));   // 자원제공주체명

            util.Control.redraw(app, "grpDefForm");
        }
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e) {

    var comSearchInput1 = e.control;
    var detailUrl = "app/itgcm/bizcmmns/popup/srvcExcnBizListPop";
    var detailTitle = "서비스실행사업목록";
    var vsInstTypeSeCd = ""; // 기관유형구분
    var vsSrvcEscnBizNo = app.lookup("dsDetail").getValue(0, "SRVC_EXCN_BIZ_NO"); // 서비스실행사업번호
    var vsSrvcYr = app.lookup("dsDetail").getValue(0, "SRVC_YR"); // 서비스년도
    var voInitValue = {
        "BIZ_YR": vsSrvcYr,
        "SRVC_BIZ_NO": "",
        "SRVC_EXCN_BIZ_NO": vsSrvcEscnBizNo,
        "BIZ_CL_SE_CD": ""
    };

    util.Dialog.open(app, detailUrl, detailTitle, 1500, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {

            app.lookup("dsDetail").setValue(0, "SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); // 자원제공주체번호
            app.lookup("dsDetail").setValue(0, "SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); // 자원제공주체명
            util.Control.redraw(app, "grpData");
        }
    }, voInitValue);
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
//function onSipb3Search(e) {
//
//    var sipb3 = e.control;
//    //종사자(담당자)검색
//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
//
//        var dialog = e.control;
//        var instrIdx = app.lookup("grdList").getSelectedRowIndex();
//        var voReturnVal = dialog.returnValue;
//
//        if (!ValueUtil.isNull(voReturnVal)) {
//            var dsPicList = app.lookup("dsPicList");
//
//            for (var i = 0; i < dsPicList.getRowCount(); i++) {
//                var picNo = dsPicList.getValue(i, "PIC_NO");
//
//                if (picNo == voReturnVal["MEMBER_NO"]) {
//                    util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
//                    return;
//                }                      
//            }
//            //리턴값 설정
//            app.lookup("dsPicList").setValue(instrIdx, "PIC_NO", voReturnVal.getValue("MEMBER_NO")); // 담당자번호
//            app.lookup("dsPicList").setValue(instrIdx, "PIC_NM", voReturnVal.getValue("FLNM")); // 담당자명
//            app.lookup("dsPicList").setValue(instrIdx, "PIC_INST_NO", voReturnVal.getValue("INST_NO")); // 담당기관번호
//            app.lookup("dsPicList").setValue(instrIdx, "PIC_INST_NM", voReturnVal.getValue("INST_NM")); // 담당기관명
//            util.Control.redraw(app, "grdList");            
//        }        
//    });    
//}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {

    var cmb3 = e.control;
    var VoCmb3 = cmb3.value;
    var VoRjctCsCnOrg = util.DataSet.getValue(app, "dsDetail", 0, "APRV_RJCT_CS_CN_ORG"); 

    // 승인상태구분값이 승인or반려 인 경우 승인/반려사유 활성화 조건문
    if (VoCmb3 == "2" || VoCmb3 == "3") {

        util.Control.setVisible(app, true, "ipb18");
        util.DataSet.setValue(app, "dsDetail", 0, "APRV_RJCT_CS_CN", VoRjctCsCnOrg);
    } else {

        util.Control.setVisible(app, false, "ipb18");
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid7Insert(e) {

    var comBtnGrid7 = e.control;

    // 프로그램 추가시 자원번호 할당
    var vnRowIdx = util.Grid.getIndex(app, "grdProgMainList");
    var vsResrceNo = util.DataSet.getValue(app, "dsDetail", 0, "RESRCE_NO");

    util.DataSet.setValue(app, "dsProgrmList", vnRowIdx, "RESRCE_NO", vsResrceNo);   

    //자원프로그램 목록 행추가 1회씩    
    var grdProgMainList = app.lookup("grdProgMainList");    
    if(app.lookup("grdProgMainList").dataSet.getRowStatedCount(cpr.data.tabledata.RowState.INSERTED) > 0) {
        app.lookup("comBtnGrid7").setEnableCtrls(false, ["I"]);
    } else {
        app.lookup("comBtnGrid7").setEnableCtrls(true, ["I"]);
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdProgMainListCellClick(e) {
    //프로그램 강의목록 조회
    var grdProgMainList = e.control;
    var nSelIdx = util.Grid.getIndex(app, "grdProgMainList");
    var resrceNo = app.lookup("dsProgrmList").getValue(nSelIdx, "RESRCE_NO");
    var progrmNo = app.lookup("dsProgrmList").getValue(nSelIdx, "PROGRM_NO");
    var dsSchdlList = app.lookup("dsSchdlList");

    dsSchdlList.setFilter("RESRCE_NO == '" + resrceNo + "' && PROGRM_NO == '" + progrmNo + "'");

    var dsInstrList = app.lookup("dsInstrList");
    dsInstrList.setFilter("RESRCE_NO == '" + resrceNo + "' && PROGRM_NO == '" + progrmNo + "'");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid2Insert(e) {

    var grdProgMainList = app.lookup("grdProgMainList");
    var nSelIdx = util.Grid.getIndex(app, "grdProgMainList");  
    var nSelDtlIdx = util.Grid.getIndex(app, "grdProgDtlList");

    if (!util.validate(app, "grpCont1")) {
        util.Grid.deleteRow(app, "grdProgDtlList", nSelDtlIdx);
        return false;
    }

    // 강의 추가시 자원번호, 프로그램번호 할당
    var vnGetRowIdx = util.Grid.getIndex(app, "grdProgMainList");
    var vnSetRowIdx = util.Grid.getIndex(app, "grdProgDtlList");
    var vsResrceNo = util.DataSet.getValue(app, "dsProgrmList", vnGetRowIdx, "RESRCE_NO");
    var vsProgrmNo = util.DataSet.getValue(app, "dsProgrmList", vnGetRowIdx, "PROGRM_NO");
    var vsBgngYmd = util.DataSet.getValue(app, "dsProgrmList", vnGetRowIdx, "PROGRM_BGNG_YMD");
    var vsEndYmd = util.DataSet.getValue(app, "dsProgrmList", vnGetRowIdx, "PROGRM_END_YMD");
    
    util.DataSet.setValue(app, "dsSchdlList", vnSetRowIdx, "RESRCE_NO", vsResrceNo);
    util.DataSet.setValue(app, "dsSchdlList", vnSetRowIdx, "PROGRM_NO", vsProgrmNo);
    util.DataSet.setValue(app, "dsSchdlList", vnSetRowIdx, "LCTRE_BGNG_YMD", vsBgngYmd);
    util.DataSet.setValue(app, "dsSchdlList", vnSetRowIdx, "LCTRE_END_YMD", vsEndYmd);
    util.DataSet.setValue(app, "dsSchdlList", vnSetRowIdx, "DEL_YN", "N");

    var sFilter     = "RESRCE_NO == '" + vsResrceNo + "' && PROGRM_NO == '" + vsProgrmNo + "'";
    var nMaxLctreSn = app.lookup("dsSchdlList").getConditionalMax(sFilter, "LCTRE_SN");
        nMaxLctreSn = cpr.utils.Util.isNullOrEmpty(nMaxLctreSn) == true ? '0' : nMaxLctreSn;

    util.DataSet.setValue(app, "dsSchdlList", vnSetRowIdx, "LCTRE_SN", Number(nMaxLctreSn) + 1);
    util.Control.redraw(app, "grpCont2_1");
}

/*
 * 그리드에서 update 이벤트 발생 시 호출.
 * Grid의 행 데이터가 수정되었을 때 이벤트.
 */
//function onGrdProgDtlListUpdate(e) {
//        var grdProgDtlList = e.control;
//        var vnRowIdx = util.Grid.getIndex(app, "grdProgDtlList");
//        var sttDt  = util.DataSet.getValue(app, "dsSchdlList", vnRowIdx, "LCTRE_BGNG_YMD");
//        var bgngHr = util.DataSet.getValue(app, "dsSchdlList", vnRowIdx, "PROGRM_BGNG_HR");
//        var endHr  = util.DataSet.getValue(app, "dsSchdlList", vnRowIdx, "PROGRM_END_HR");
//        var sttYear  = sttDt.substring(0,4);
//        var sttMonth = sttDt.substring(4,2);
//        var sttDay   = sttDt.substring(6,2);
//        var bgngDate = new Date(sttYear,sttMonth,sttDay,bgngHr.substring(0,2),bgngHr.substring(2,2));
//        var endDate  = new Date(sttYear,sttMonth,sttDay,endHr.substring(0,2),endHr.substring(2,2));
//        var calSec = endDate.getTime() - bgngDate.getTime();
//        var calMin = calSec / 1000 / 60 / 60;
//        console.log("가시간 ::" + calSec / 1000 / 60); // 분
//        console.log("나시간 ::" + calSec / 1000 / 60 / 60); //시간
//        //강의시간 계산
//        util.DataSet.setValue(app, "dsSchdlList", vnRowIdx, "LCTRE_SUM_HR", parseInt(calMin));
//}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdProgDtlListCellClick(e) {

    //프로그램 강사목록 조회
    var grdProgDtlList = app.lookup("grdProgDtlList"); 
        var nSelIdx = util.Grid.getIndex(app, "grdProgDtlList");

    var resrceNo = app.lookup("dsSchdlList").getValue(nSelIdx, "RESRCE_NO");
    var progrmNo = app.lookup("dsSchdlList").getValue(nSelIdx, "PROGRM_NO");
    var lctreSn  = app.lookup("dsSchdlList").getValue(nSelIdx, "LCTRE_SN");
    var dsSchdlList = app.lookup("dsInstrList");

    dsSchdlList.setFilter("RESRCE_NO == '" + resrceNo + "' && PROGRM_NO == '" + progrmNo + "' && LCTRE_SN == " + lctreSn);
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid3Insert(e) {
    // 강사 추가시 자원번호, 프로그램번호, 강의번호 할당
    var vnGetRowIdx = util.Grid.getIndex(app, "grdProgDtlList");
    var vnSetRowIdx = util.Grid.getIndex(app, "grdInstrList");
    var vsResrceNo = util.DataSet.getValue(app, "dsSchdlList", vnGetRowIdx, "RESRCE_NO");
    var vsProgrmNo = util.DataSet.getValue(app, "dsSchdlList", vnGetRowIdx, "PROGRM_NO");
    var vnLctreNo = util.DataSet.getValue(app, "dsSchdlList", vnGetRowIdx, "LCTRE_SN");

    util.DataSet.setValue(app, "dsInstrList", vnSetRowIdx, "RESRCE_NO", vsResrceNo);
    util.DataSet.setValue(app, "dsInstrList", vnSetRowIdx, "PROGRM_NO", vsProgrmNo);
    util.DataSet.setValue(app, "dsInstrList", vnSetRowIdx, "LCTRE_SN", vnLctreNo);
    util.DataSet.setValue(app, "dsInstrList", vnSetRowIdx, "PCHPRS_YN", "Y");
    util.DataSet.setValue(app, "dsInstrList", vnSetRowIdx, "DEL_YN", "N");
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb2Search(e) {
    var sipb2 = e.control;
    //종사자(강사)검색
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

        var dialog = e.control;
        var instrIdx = app.lookup("grdInstrList").getSelectedRowIndex();
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            var dsInstrList = app.lookup("dsInstrList");

            for (var i = 0; i < dsInstrList.getRowCount(); i++) {
                var instrEnfsnNo = dsInstrList.getValue(i, "INSTR_ENFSN_NO");

                if (instrEnfsnNo == voReturnVal["ENFSN_NO"]) {
                    util.Msg.alert(app, "해당 강사가 존재합니다.\n다시 선택해 주십시오.");
                    return;
                }
            }
            //리턴값 설정
//            dsInstrList.setValue(instrIdx, "INSTR_ENFSN_NM", voReturnVal["FLNM"]); //강사종사자명(FLNM_ENCPT)
            dsInstrList.setValue(instrIdx, "INSTR_ENFSN_NM", voReturnVal.getValue("FLNM")); // 강사종사자명(FLNM_ENCPT)
//            dsInstrList.setValue(instrIdx, "INSTR_ENFSN_NO", voReturnVal["MEMBER_NO"]); //강사종사자번호(MEMBER_NO)
            dsInstrList.setValue(instrIdx, "INSTR_ENFSN_NO", voReturnVal.getValue("MEMBER_NO")); //강사종사자번호(MEMBER_NO)
            util.Control.redraw(app, "grpCont2_2");
        }
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e) {
    //종사자(강사)검색
    var sipb2 = e.control;
    sipb2.value = "";
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTabPgmSelectionChange(e) {
    var vnSeltTabId = util.Tab.getSelectedId(app, "tabPgm");
    var submission = null;
    app.lookup("dmSearch").clear(); // 조회조건
    app.lookup("dmSearch").setValue("RESRCE_NO", util.DataSet.getValue(app, "dsDetail", 0, "RESRCE_NO"));

    if (msCrudType != "CREATE") {
        //프로그램
        if (vnSeltTabId == "1") {
            app.lookup("dsProgrmList").clear(); // 프로그램목록
            submission = "subResrceProgrm";

        } //담당자
        else if (vnSeltTabId == "2") {
            util.DataSet.clear(app, "dsPicList");
            submission = "subResrcePic";

        } //변경이력
        else if (vnSeltTabId == "3") {
            util.DataSet.clear(app, "dsChgHstrList");
            submission = "subResrceChgHstr";

        }
        //조회 서브미션 호출
        util.Submit.send(app, submission, function(pbSuccess) {

            if (pbSuccess) {
                if (vnSeltTabId == "1") {
                    app.lookup("dsSchdlList").clear(); // 강의목록

                    var nRowCnt = util.Grid.getRowCount(app, "grdProgMainList");

                    if (nRowCnt > 0) {
                         util.Grid.selectRow(app, "grdProgMainList", 0, false);
                        app.lookup("dsInstrList").clear(); // 강사목록
                        app.lookup("dmSearch").setValue("PROGRM_NO", app.lookup("dsProgrmList").getValue(0, "PROGRM_NO"));

                        util.Submit.send(app, "subResrceProgrmSchdl", function(pbSuccess) {
                            if (pbSuccess) {
                                
                                var nDtlRowCnt = util.Grid.getRowCount(app, "grdProgDtlList");

                                if (nDtlRowCnt > 0) {
                                    util.Grid.selectRow(app, "grdProgDtlList", 0, false);
                                    app.lookup("dmSearch").setValue("LCTRE_SN", app.lookup("dsSchdlList").getValue(0, "LCTRE_SN"));

                                    util.Submit.send(app, "subResrceProgrmInstr", function(pbSuccess) {});
                                }
                            }
                        });
                    }
                }
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            util.Control.redraw(app, "tabPgm");
        });
    }
}

/*
 * 폼제어(드림, 디딤)
 */
//function selectSchdl(scSeltVal) {
//
//    if (ValueUtil.isNull(scSeltVal)) return false;
//
//    var vcGrpDefFormLot = app.lookup("grpDefForm4").getLayout();
//
//    // 기관에 따른 일정 Row Visible 초기화
//    moSchdlVisibleRowIdx.def.forEach(function(idx) {
//        vcGrpDefFormLot.setRowVisible(idx, false);
//    });
//
//    // 서비스 유형에 따라 Row Visible 처리    
//    moSchdlVisibleRowIdx[scSeltVal].forEach(function(idx) {
//        vcGrpDefFormLot.setRowVisible(idx, true);
//    });
//
//    // 디딤/드림에 따른 타이틀 변경
//    if(untTaskwk == "U07"){
//        app.lookup("comformtitle4").title = "추가일정";
//    } else if (untTaskwk == "U08") {
//        app.lookup("comformtitle4").title = "입소일정";
//    }
//}

/*
 * 디딤자원명 ++
 */
//function getU07ResrceNm() {
//
//    var dsEntscList = app.lookup("dsEntscList");
//    var dsDetail    = app.lookup("dsDetail");
//    var objRdo = app.lookup("rdb6");
//    var sText = "";
//
//    if(dsEntscList.getValue(0, "ENTSC_PENU_NO") != null && dsEntscList.getValue(0, "ENTSC_PENU_NO") != "" && dsEntscList.getValue(0, "ENTSC_PENU_NO") != "0") {
//        sText = dsEntscList.getValue(0, "ENTSC_PENU_NO") + "기";        
//    }
//
//    var resrceNm = vsYear + "/" + objRdo.text + "/" + sText;
//
//    dsDetail.setValue(0, "PVSN_RESRCE_NM", resrceNm);
//
//    app.lookup("grpDefCont").redraw();
//}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
//function onRdb6SelectionChange(e){
//    var rdb6 = e.control;
//    getU07ResrceNm();
//}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
//function onNbe3ValueChange(e){
//    var nbe3 = e.control;
//    getU07ResrceNm();
//}

/*
 * 드림자원명 ++
 */
//function getU08ResrceNm() {
//    
//    var dsEntscList = app.lookup("dsEntscList");
//    var dsDetail    = app.lookup("dsDetail");
//    var objRdo = app.lookup("rdb5");
//    var sText = "";
//
//    if(dsEntscList.getValue(0, "ENTSC_PENU_NO") != null && dsEntscList.getValue(0, "ENTSC_PENU_NO") != "" && dsEntscList.getValue(0, "ENTSC_PENU_NO") != "0") {
//        sText = dsEntscList.getValue(0, "ENTSC_PENU_NO") + "기";        
//    }
//
//    var resrceNm = vsYear + "/" + objRdo.text + "/" + sText;
//
//    dsDetail.setValue(0, "PVSN_RESRCE_NM", resrceNm);
//
//    app.lookup("grpDefCont").redraw();
//}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
//function onRdb5SelectionChange(e){
//    var rdb5 = e.control;
//    getU08ResrceNm();
//}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
//function onNbe2ValueChange(e){
//    var nbe2 = e.control;
//    getU08ResrceNm();
//}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid7Delete(e){
    var comBtnGrid7 = e.control;
    if(app.lookup("grdProgMainList").dataSet.getRowStatedCount(cpr.data.tabledata.RowState.INSERTED) == 0) {
            app.lookup("comBtnGrid7").setEnableCtrls(true, ["I"]);
        } else {
            app.lookup("comBtnGrid7").setEnableCtrls(false, ["I"]);
        }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti5ValueChange(e){
    var dti5 = e.control;
    var nSelIdx      = util.Grid.getIndex(app, "grdProgMainList");     
    var dsProgrmList = app.lookup("dsProgrmList"); 

    var bgngYmd = dsProgrmList.getValue(nSelIdx, "PROGRM_BGNG_YMD");
    var endYmd  = dsProgrmList.getValue(nSelIdx, "PROGRM_END_YMD");

        if (bgngYmd != null && bgngYmd != "" && endYmd != null && endYmd != "") {
        if (bgngYmd > endYmd) {
            alert("시작일자는 종료일자보다 클 수 없습니다.");
            dsProgrmList.setValue(nSelIdx, "PROGRM_BGNG_YMD", "");
            return false;
        }
    }
    return true;     
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti8ValueChange(e){
    var dti8 = e.control;
    var nSelIdx      = util.Grid.getIndex(app, "grdProgMainList");     
    var dsProgrmList = app.lookup("dsProgrmList"); 
    var bgngYmd = dsProgrmList.getValue(nSelIdx, "PROGRM_BGNG_YMD");
    var endYmd  = dsProgrmList.getValue(nSelIdx, "PROGRM_END_YMD");

        if (bgngYmd != null && bgngYmd != "" && endYmd != null && endYmd != "") {
        if (bgngYmd > endYmd) {
            alert("시작일자는 종료일자보다 클 수 없습니다.");
            dsProgrmList.setValue(nSelIdx, "PROGRM_END_YMD", "");
            return false;
        }
    }
    return true;     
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
    
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");   
    util.Control.setReadOnly(app, true, "cmbSvcLv3");
    util.Control.setReadOnly(app, true, "cmbSvcLv4");

    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
    var bFlag = false;

    for(var i=0; i<dsSrvcResrceMlsfcSeCd.getRowCount(); i++) {
        if(dsSrvcResrceMlsfcSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,2) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }
    if (bFlag){
        util.Control.setFocus(app, "cmbSvcLv2");
        util.Control.setReadOnly(app, false, "cmbSvcLv2");
//        util.Msg.alert(app, "자원제공서비스 중분류를 선택해 주십시오.");
        return false;
    }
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
    
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
    var cmb2 = app.lookup("cmbSvcLv2").value;
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");

    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceSclasSeCd = app.lookup("dsSrvcResrceSclasSeCd"); 
    var bFlag = false;
    
    util.Control.setReadOnly(app, true, "cmbSvcLv3");

    for(var i=0; i<dsSrvcResrceSclasSeCd.getRowCount(); i++) {
        if(dsSrvcResrceSclasSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,4) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }

    if (bFlag){
        util.Control.setFocus(app, "cmbSvcLv3");
        util.Control.setReadOnly(app, false, "cmbSvcLv3");
//        util.Msg.alert(app, "자원제공서비스 소분류를 선택해 주십시오.");
        return false;
    }
    
    // 2022.11.07 자원제공서비스중분류가 기타(텍스트입력)일 경우 
    var sEtcNm = "";
    
    if(dsSrvcResrceMlsfcSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb2 + "'") != null) {
         var rIdx = dsSrvcResrceMlsfcSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb2 + "'").getIndex();
         sEtcNm   = dsSrvcResrceMlsfcSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //자원제공서비스중분류 - 기타추가
     }

    if(sEtcNm == "Y"){
        util.Control.setVisible(app, false, "cmbSvcLv4");
        util.Control.setVisible(app, true, "ipb4");
        util.Control.setFocus(app, "ipb4");
    } else {
        util.Control.setVisible(app, true, "cmbSvcLv4");
        util.Control.setVisible(app, false, "ipb4");
    }

    /* 2022-12-26 여가부요청 / 보건복지부 코드 셋팅*/
    for (var i = 0; i < dsSrvcResrceMlsfcSeCd.getRowCount(); i++){
        var cmmnsVal   = dsSrvcResrceMlsfcSeCd.getValue(i, "CMMNS_CD_VALUE");
        var addMngVal  = dsSrvcResrceMlsfcSeCd.getValue(i, "ADDTNG_MNG_VALUE1");
        if (vsNewVal == cmmnsVal){
//            console.log(vsNewVal);
//            console.log(cmmnsVal);
//            console.log(addMngVal);
            util.DataSet.setValue(app, "dsDetail", 0, "MOHW_SRVC_RESRCE_CL_SE_CD", addMngVal);
            break;
        }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e) {
    var cmbSvcLv3 = e.control;
    var vaNewSelt = e.newSelection;

    var dsSrvcResrceSclasSeCd = app.lookup("dsSrvcResrceSclasSeCd");
    var cmb3 = app.lookup("cmbSvcLv3").value;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");

    vcCmbSvcLv4.putValue("");

    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceDtlSeCd = app.lookup("dsSrvcResrceDtlSeCd");
    var bFlag = false;

    util.Control.setReadOnly(app, true, "cmbSvcLv4");

    for(var i=0; i<dsSrvcResrceDtlSeCd.getRowCount(); i++) {
        if(dsSrvcResrceDtlSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,6) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }
    if (bFlag){
        util.Control.setFocus(app, "cmbSvcLv4");
        util.Control.setReadOnly(app, false, "cmbSvcLv4");
//        util.Msg.alert(app, "자원제공서비스 상세분류를 선택해 주십시오.");
        return false;
    }
    
    // 2022.11.07 자원제공서비스소분류가 기타(텍스트입력)일 경우 
    var sEtcNm = "";
    
    if(dsSrvcResrceSclasSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb3 + "'") != null) {
         var rIdx = dsSrvcResrceSclasSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb3 + "'").getIndex();
         sEtcNm   = dsSrvcResrceSclasSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //자원제공서비스중분류 - 기타추가

     }

    if(sEtcNm == "Y"){
        util.Control.setVisible(app, false, "cmbSvcLv4");
        util.Control.setVisible(app, true, "ipb4");
        util.Control.setFocus(app, "ipb4");
    } else {
        util.Control.setVisible(app, true, "cmbSvcLv4");
        util.Control.setVisible(app, false, "ipb4");
    }

    /* 2022-12-26 여가부요청 / 보건복지부 코드 셋팅*/
    for (var i = 0; i < dsSrvcResrceSclasSeCd.getRowCount(); i++){
        var cmmnsVal   = dsSrvcResrceSclasSeCd.getValue(i, "CMMNS_CD_VALUE");
        var addMngVal  = dsSrvcResrceSclasSeCd.getValue(i, "ADDTNG_MNG_VALUE1");
        if (vsNewVal == cmmnsVal){
//            console.log(vsNewVal);
//            console.log(cmmnsVal);
//            console.log(addMngVal);
            util.DataSet.setValue(app, "dsDetail", 0, "MOHW_SRVC_RESRCE_CL_SE_CD", addMngVal);
            break;
        }
    }
}


/*
 * 그리드콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbGrdSvcLv1SelectionChange(e) {
    var cmb5 = e.control;
    var vaNewSelt = e.newSelection;
    var vsNewVal = vaNewSelt[0].value;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vcCmbSvcLv2 = app.lookup("cmbGrdSvcLv2");
    var vcCmbSvcLv3 = app.lookup("cmbGrdSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbGrdSvcLv4");

    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
    //util.Control.setReadOnly(app, true, "cmbGrdSvcLv2");
    util.Control.setReadOnly(app, true, "cmbGrdSvcLv3");
    util.Control.setReadOnly(app, true, "cmbGrdSvcLv4");
    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
    var bFlag = false;

    for(var i=0; i<dsSrvcResrceMlsfcSeCd.getRowCount(); i++) {
        if(dsSrvcResrceMlsfcSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,2) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }
    if (bFlag){
        util.Control.setFocus(app, "cmbGrdSvcLv2");
        util.Control.setReadOnly(app, false, "cmbGrdSvcLv2");
//        util.Msg.alert(app, "자원제공서비스 중분류를 선택해 주십시오.");
        return false;
    }
}

/*
 * 그리드콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbGrdSvcLv2SelectionChange(e) {
    var cmbGrdSvcLv2 = e.control;
    var vaNewSelt = e.newSelection;
    var vsNewVal = vaNewSelt[0].value;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vcCmbSvcLv3 = app.lookup("cmbGrdSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbGrdSvcLv4");

    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");

    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceSclasSeCd = app.lookup("dsSrvcResrceSclasSeCd");
    var bFlag = false;

    util.Control.setReadOnly(app, true, "cmbGrdSvcLv3");

    for(var i=0; i<dsSrvcResrceSclasSeCd.getRowCount(); i++) {
        if(dsSrvcResrceSclasSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,4) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }
    if (bFlag){
        util.Control.setFocus(app, "cmbGrdSvcLv3");
        util.Control.setReadOnly(app, false, "cmbGrdSvcLv3");
//        util.Msg.alert(app, "자원제공서비스 소분류를 선택해 주십시오.");
        return false;
    }
}

/*
 * 그리드콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbGrdSvcLv3SelectionChange(e) {
    var cmbGrdSvcLv3 = e.control;
    var vaNewSelt = e.newSelection;
    var vsNewVal = vaNewSelt[0].value;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vcCmbSvcLv4 = app.lookup("cmbGrdSvcLv4");
    vcCmbSvcLv4.putValue("");
    
    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceDtlSeCd = app.lookup("dsSrvcResrceDtlSeCd");
    var bFlag = false;

    util.Control.setReadOnly(app, true, "cmbGrdSvcLv4");

    for(var i=0; i<dsSrvcResrceDtlSeCd.getRowCount(); i++) {
        if(dsSrvcResrceDtlSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,6) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }
    if (bFlag){
        util.Control.setFocus(app, "cmbGrdSvcLv4");
        util.Control.setReadOnly(app, false, "cmbGrdSvcLv4");
//        util.Msg.alert(app, "자원제공서비스 상세분류를 선택해 주십시오.");
        return false;
    }
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    var grdList = e.control;
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e){
    var comSearchInput2 = e.control;
        //종사자(담당자)검색
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

        var dialog = e.control;
        var instrIdx = app.lookup("grdList").getSelectedRowIndex();
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            var dsPicList = app.lookup("dsPicList");
//                console.log("MEMBER_NO:::::" + voReturnVal.getValue("MEMBER_NO"));
            for (var i = 0; i < dsPicList.getRowCount(); i++) {
                var picNo = dsPicList.getValue(i, "PIC_NO");
//                console.log("PIC_NO:::::" + picNo);

                if (picNo == voReturnVal.getValue("MEMBER_NO")) {
                    util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해 주십시오.");
                    return;
                }                      
            }
            //리턴값 설정
            app.lookup("dsPicList").setValue(instrIdx, "PIC_NO", voReturnVal.getValue("MEMBER_NO")); // 담당자번호
            app.lookup("dsPicList").setValue(instrIdx, "PIC_NM", voReturnVal.getValue("FLNM")); // 담당자명
            app.lookup("dsPicList").setValue(instrIdx, "PIC_INST_NO", voReturnVal.getValue("INST_NO")); // 담당기관번호
            app.lookup("dsPicList").setValue(instrIdx, "PIC_INST_NM", voReturnVal.getValue("INST_NM")); // 담당기관명
            util.Control.redraw(app, "grdList");            
        }        
    });  
}

/*
 * "중복 확인" 아웃풋(opt28)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt28Click(e){

    var opt28 = e.control;
    
    if(msCrudType != "READ") {
        
        var ipb13 = app.lookup("ipb13");
        var nm = ipb13.value;
    
        if (ValueUtil.isNull(nm)) {
            util.Msg.alert(app, "자원명을 입력해 주십시오.");
            return false;
        }
    
        var dmChkNm = app.lookup("dmChkNm");
    
        dmChkNm.setValue("nm", nm);
    
        util.Submit.send(app, "subChk", function(){
    
            if (dmChkNm.getValue("nmExists") == 1) {
                util.Msg.confirm(app, "동일한 자원제공서비스명이 존재합니다. 계속 진행하시겠습니까?", null,
                function() { //진행
                    bDupChkFlag = true;                 
                },
                function() { //취소
                    ipb13.value = "";
                    ipb13.focus();
    
                    bDupChkFlag = false;
                    return false;
    
                }, "중복확인");
            } else {
                util.Msg.alert(app, "사용 가능한 서비스명입니다.");
                bDupChkFlag = true;
            }
        });        
    }
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb13ValueChange(e){

    var ipb13 = e.control;

    if(e.oldValue != e.newValue) {
        bDupChkFlag = false;
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid2BeforeInsert(e){
    
    var comBtnGrid2 = e.control;

    var rowCnt = app.lookup("grdProgMainList").getRowCount();
    if(rowCnt ==0){
        util.Msg.alert(app, "프로그램목록을 입력해 주십시오.");
        return false;
    }     
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid3BeforeInsert(e){

    var comBtnGrid3 = e.control;

    var rowCnt = app.lookup("grdProgDtlList").getRowCount();
    if(rowCnt ==0){
        util.Msg.alert(app, "강의목록을 입력해 주십시오.");
        return false;
    }         
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
 
    app.close();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    
    var cbx1   = e.control;
    var cmbVal = cbx1.value;
    
    var VoDpsitrNmOrg    = util.DataSet.getValue(app, "dsDetail", 0, "DPSITR_NM_ORG"); //기탁자명 복사
    var VoDpsitrTelnoOrg = util.DataSet.getValue(app, "dsDetail", 0, "DPSITR_TELNO_ORG"); //기탁자 전화번호 복사
    var VoRsfrInstNoOrg  = util.DataSet.getValue(app, "dsDetail", 0, "RSFR_INST_NO_ORG"); //자원제공주체번호 복사
    var VoRsfrInstNmOrg  = util.DataSet.getValue(app, "dsDetail", 0, "RSFR_INST_NM_ORG"); //자원제공주체명 복사    
    console.log(cmbVal);
    if("Y" == cmbVal){
//        util.Control.setValue(app, "ipb5", "익명");
        app.lookup("dsDetail").setValue(0, "DPSITR_ANYM_YN" , cmbVal);             // 기탁자익명여부
        
        app.lookup("dsDetail").setValue(0, "DPSITR_NM"      , VoDpsitrNmOrg);      // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ORG"  , VoDpsitrNmOrg);      // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ENCPT", VoDpsitrNmOrg);      // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_TELNO"   , VoDpsitrTelnoOrg);   // 기탁자전화번호

        app.lookup("dsDetail").setValue(0, "RSFR_INST_NO"   , VoRsfrInstNoOrg);    // 자원제공주체번호
        app.lookup("dsDetail").setValue(0, "RSFR_INST_NM"   , VoRsfrInstNmOrg);    // 자원제공주체명   
        
        util.Control.setEnable(app, false, ["ipb5", "cmnDpsitrTelno"]);
             
    }else{
//        util.Control.setValue(app, "ipb5", "");
        app.lookup("dsDetail").setValue(0, "DPSITR_ANYM_YN" , cmbVal);     // 기탁자익명여부
        
        app.lookup("dsDetail").setValue(0, "DPSITR_NM", ""); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ORG", ""); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_NM_ENCPT", ""); // 기탁자명
        app.lookup("dsDetail").setValue(0, "DPSITR_TELNO", ""); // 기탁자전화번호

        app.lookup("dsDetail").setValue(0, "RSFR_INST_NO", VoRsfrInstNoOrg); // 자원제공주체번호
        app.lookup("dsDetail").setValue(0, "RSFR_INST_NM", VoRsfrInstNmOrg); // 자원제공주체명           
              
//        util.Control.setReadOnly(app, false, "csiRsfrInstNo");              
        util.Control.setEnable(app, true, ["ipb5", "cmnDpsitrTelno"]);
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx2ValueChange(e){
    var cbx2 = e.control;
    
    if("Y" == cbx2.value){
        util.Control.setValue(app, "nbe4", "0");
//        util.Control.setEnable(app, false, "nbe4");
        app.lookup("dsDetail").setValue(0, "ME_ALOTM_YN" , cbx2.value);     // 본인부담금여부        
    }else{
        util.Control.setValue(app, "nbe4", "0");        
//        util.Control.setEnable(app, true, "nbe4");
        app.lookup("dsDetail").setValue(0, "ME_ALOTM_YN" , cbx2.value);     // 본인부담금여부        
    }
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe6ValueChange(e){
    var nbe6 = e.control;
    
    if(nbe6.value < 0) return false;
    
    var currVal  = app.lookup("dsDetail").getValue(0, "DPSTN_SUM_QY_CNT"); /* 제공량*/
    var untpcAmt = app.lookup("dsDetail").getValue(0, "DPSTN_UNT_UNTPC_AMT"); /* 단위당단가*/
    
    var currVal  = ValueUtil.fixNumber(currVal);
    var amtVal   = ValueUtil.fixNumber(untpcAmt)
    
    var sumVal = (currVal * amtVal);
    
    app.lookup("dsDetail").setValue(0, "DPSTN_SUM_AMT", sumVal);
    app.lookup("grpDefForm3").redraw();
}

/*
 * 넘버 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onNbe6Blur(e){
    var nbe6 = e.control;
    
    if(nbe6.value < 0) return false;
    
    var currVal  = app.lookup("dsDetail").getValue(0, "DPSTN_SUM_QY_CNT"); /* 제공량*/
    var untpcAmt = app.lookup("dsDetail").getValue(0, "DPSTN_UNT_UNTPC_AMT"); /* 단위당단가*/
    
    var currVal  = ValueUtil.fixNumber(currVal);
    var amtVal   = ValueUtil.fixNumber(untpcAmt)
    
    var sumVal = (currVal * amtVal);
    
    app.lookup("dsDetail").setValue(0, "DPSTN_SUM_AMT", sumVal);
    app.lookup("grpDefForm3").redraw();    
}

/*
 * 넘버 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onNbe7Blur(e){
    var nbe7 = e.control;
    
    if(nbe7.value < 0) return false;
    
    var currVal  = app.lookup("dsDetail").getValue(0, "DPSTN_SUM_QY_CNT"); /* 제공량*/
    var untpcAmt = app.lookup("dsDetail").getValue(0, "DPSTN_UNT_UNTPC_AMT"); /* 단위당단가*/
    
    var currVal  = ValueUtil.fixNumber(currVal);
    var amtVal   = ValueUtil.fixNumber(untpcAmt)
    
    var sumVal = (currVal * amtVal);
    
    app.lookup("dsDetail").setValue(0, "DPSTN_SUM_AMT", sumVal);
    app.lookup("grpDefForm3").redraw();     
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe11ValueChange(e){
    var nbe11 = e.control;
    
    if(nbe11.value < 0) return false;
    
    var currVal  = app.lookup("dsDetail").getValue(0, "DPSTN_SUM_QY_CNT"); /* 제공량*/
    var untpcAmt = app.lookup("dsDetail").getValue(0, "DPSTN_UNT_UNTPC_AMT"); /* 단위당단가*/
    
    var currVal  = ValueUtil.fixNumber(currVal);
    var amtVal   = ValueUtil.fixNumber(untpcAmt)
    
    var sumVal = (currVal * amtVal);
    
    app.lookup("dsDetail").setValue(0, "DPSTN_SUM_AMT", sumVal);
    app.lookup("grpDefForm3").redraw();        
}


/*
 * 넘버 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onNbe11Blur(e){
    var nbe11 = e.control;
    
    if(nbe11.value < 0) return false;
    
    var currVal  = app.lookup("dsDetail").getValue(0, "DPSTN_SUM_QY_CNT"); /* 제공량*/
    var untpcAmt = app.lookup("dsDetail").getValue(0, "DPSTN_UNT_UNTPC_AMT"); /* 단위당단가*/
    
    var currVal  = ValueUtil.fixNumber(currVal);
    var amtVal   = ValueUtil.fixNumber(untpcAmt)
    
    var sumVal = (currVal * amtVal);
    
    app.lookup("dsDetail").setValue(0, "DPSTN_SUM_AMT", sumVal);
    app.lookup("grpDefForm3").redraw();     
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe12ValueChange(e){
    var nbe12 = e.control;
    
    if(nbe12.value < 0) return false;
    
    var currVal  = app.lookup("dsDetail").getValue(0, "DPSTN_SUM_QY_CNT"); /* 제공량*/
    var untpcAmt = app.lookup("dsDetail").getValue(0, "DPSTN_UNT_UNTPC_AMT"); /* 단위당단가*/
    
    var currVal  = ValueUtil.fixNumber(currVal);
    var amtVal   = ValueUtil.fixNumber(untpcAmt)
    
    var sumVal = (currVal * amtVal);

    app.lookup("dsDetail").setValue(0, "DPSTN_SUM_AMT", sumVal);
    app.lookup("grpDefForm3").redraw();    
}

/*
 * 넘버 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onNbe12Blur(e){
    var nbe12 = e.control;
    
    if(nbe12.value < 0) return false;
    
    var currVal  = app.lookup("dsDetail").getValue(0, "DPSTN_SUM_QY_CNT"); /* 제공량*/
    var untpcAmt = app.lookup("dsDetail").getValue(0, "DPSTN_UNT_UNTPC_AMT"); /* 단위당단가*/
    
    var currVal  = ValueUtil.fixNumber(currVal);
    var amtVal   = ValueUtil.fixNumber(untpcAmt)
    
    var sumVal = (currVal * amtVal);
    
    app.lookup("dsDetail").setValue(0, "DPSTN_SUM_AMT", sumVal);
    app.lookup("grpDefForm3").redraw();     
}

/*
 * "파일 다운" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var grdList = e.control;
    var grdCellIndx = e.cellIndex;
    
    if(grdCellIndx == "4"){
        
        var nIdx        = util.Grid.getIndex(app, "grd1");
        var filename    = util.Grid.getCellValue(app, "grd1", "REAL_FILE_NM", nIdx);
        var atfino      = util.Grid.getCellValue(app, "grd1", "ATFINO", nIdx);
        var mngSn       = util.Grid.getCellValue(app, "grd1", "MNG_SN", nIdx);
        var serverFilename = util.Grid.getCellValue(app, "grd1", "STRG_FILE_NM", nIdx);
        
    //    var vsColName = grdList.detail.getColumn(e.cellIndex).columnName;
    //    if(vsColName != '파일다운'){ return true;}
    
        if("" == atfino || null == atfino || undefined == atfino){
            var psTitle = "첨부파일";
            var psMsgId = "첨부된 파일이 없습니다.";
            util.Msg.alert(app, psMsgId, null, null, psTitle, null);   
        }else{
            var locArr = location.href.split("/");
            var contextPath = "";
            if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
                contextPath = "/" + locArr[3];
            }
            var loc = contextPath + "/isry/itgcm/sysmgmt/file/fileDown.do" + 
                "?filename=" + encodeURIComponent(filename == null ? "" : filename) +
                "&atfino=" + encodeURIComponent(atfino == null ? "" : atfino) +
                "&mngSn=" + encodeURIComponent(mngSn == null ? "" : mngSn) +
                "&serverFilename=" + encodeURIComponent(serverFilename == null ? "" : serverFilename);
            
            $.ajax({
                url: loc,
                data: {},
                method: "GET",
                //dataType: "json",
                cache: false,
                xhrFields: {
                    responseType: "blob"
                }
            })
            .done(function (data, message, xhr) { 
                //hideAjaxImage(); 
                if (xhr.readyState == 4 && xhr.status == 200) {
                    // 성공했을때만 파일 다운로드 처리하고
                    var disposition = xhr.getResponseHeader('Content-Disposition'); 
                    var filename; 
                    if (disposition && disposition.indexOf('attachment') !== -1) { 
                        var filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/; 
                        var matches = filenameRegex.exec(disposition); 
                        if (matches != null && matches[1]) filename = matches[1].replace(/['"]/g, ''); 
                    } 
                    var blob = new Blob([data]); 
                    var link = document.createElement('a'); 
                    link.href = window.URL.createObjectURL(blob); 
                    link.download = decodeURIComponent(filename); 
                    link.click(); 
                } else {
                    //실패했을때는 alert 메시지 출력
                    alert("다운로드에 실패하였습니다."); 
                }
            })
            .fail(function(xhr, status, errorThrown) {
                alert("다운로드에 실패하였습니다.");
                //console.log("xhr", xhr);
                //console.log("errorThrown", errorThrown);
                //console.log("status", status);
            });
            
        }      
    }
}
    
    
     
     
