/************************************************
 * @파일명 : rgnSoctyHnfTrnngInsert.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 5. 17. 오전 10:03:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/* 접속한 종사자정보 & 단위업무구분코드*/
var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자 번호
var instNm = util.Auth.getUserInfo(app, "INST_NM"); // 기관명
var instNo = util.Auth.getUserInfo(app, "INST_NO"); // 기관 번호

/* 일자*/
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsHour = moment().format("HHmm"); // 현재시간(HH:mm)

/* CRUD상태*/
var msCrudType = "";

/* 버튼권한 제어*/
var inqUseYn = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN"); //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN"); //상세조회버튼사용여부
var mngUseYn = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN"); //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var regUseYn = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN"); //등록버튼사용여부
var mdfUseYn = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN"); //수정버튼사용여부
var delUseYn = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN"); //삭제버튼사용여부

/* 버튼*/
var boInqUser = true; /* 목록*/
var boDtlUser = true; /* 상세*/
var boMngUser = true; /* 관리*/
var boReqUser = true; /* 저장*/
var boMdfUser = true; /* 수정*/
var boDelUser = true; /* 삭제*/
var btnUseVal = {};
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            /* 지원인원합계*/
            setSumNope();
            
            /* 첨부파일조회*/
            app.lookup("cmnsinglefileupload").getFiles();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        fn_setDtlCrud("READ");
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            /* 지역사회인력양성관리번호(저장후 key값 return)*/
            var rgnKey = app.lookup("subSave").getMetadata("RGN_SOCTY_HNF_TRNNG_MNG_NO");
            console.log("지역사회인력양성관리번호(저장후 key값 return)=[" + rgnKey + "]");
            
            if (rgnKey != "" && rgnKey != null) {
                console.log("key값 셋팅");
                app.lookup("dmSearch").setValue("RGN_SOCTY_HNF_TRNNG_MNG_NO", rgnKey);
            } else {
                console.log("key값 미셋팅");
            }
            
            doDetail("save");
        }
    });
}

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            /* 공통코드 미지원 필터(삭제, 미지원)*/
            /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
            var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
            var vcRdoList = AppUtil.getComponentList(app, "grpData", "radiobutton");
            var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0";
            
            for (var idx = 0; idx < vcCmbList.length; idx++) {
                
                var vcCmbId = vcCmbList[idx].id;
                var vcCmbCtrol = app.lookup(vcCmbId);
                
                var cmbFbl = vcCmbCtrol.fieldLabel;
                var cmbText = vcCmbCtrol.text;
                
                /* 코드필터*/
                if (vcCmbId != "" && vcCmbId != null) {
                    vcCmbCtrol.filterExp = filterExp;
                }
            }
            for (var idx = 0; idx < vcRdoList.length; idx++) {
                
                var vcRdoId = vcRdoList[idx].id;
                var vcRdoCtrol = app.lookup(vcRdoId);
                
                var rdoFbl = vcRdoCtrol.fieldLabel;
                var rdoText = vcRdoCtrol.text;
                
                /* 코드필터*/
                if (vcRdoId != "" && vcRdoId != null) {
                    vcRdoCtrol.filterExp = filterExp;
                }
            }
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
    console.log("지역사회등록.msCrudType=[" + msCrudType + "]");
    
    if (psType == "READ") {
        msCrudType = "READ";
        
        /* 버튼*/
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate"]);
        
        /* 전체form ReadOnly 여부*/
        util.Control.setReadOnly(app, true, ["grpData"]);
        
    } else {
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            /* 버튼*/
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
            util.Control.setVisible(app, false, ["btnUpdate"]);
            
            /* 전체form ReadOnly 여부*/
            util.Control.setReadOnly(app, false, ["grpData"]);
            
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            /* 버튼*/
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
            util.Control.setVisible(app, false, ["btnUpdate"]);
            
            /* 전체form ReadOnly 여부*/
            util.Control.setReadOnly(app, false, ["grpData"]);
        }
    }
    
    util.Control.redraw(app, "grpData");
}

/**
 * 지원인원합계
 */
function setSumNope() {
    
    var dsList = app.lookup("dsList");
    var dsListCol = dsList.getColumnNames();
    
    var maleTotSum = 0; /* 남자인원합계*/
    var femaleTotSum = 0; /* 여자인원합계*/
    
    dsListCol.forEach(function(each, idx) {
        var colNm = each;
        
        if (colNm.indexOf("_MALE_NOPE") > -1) {
            maleTotSum += ValueUtil.fixNumber(dsList.getValue(0, colNm));
        }
        if (colNm.indexOf("_FEMALE_NOPE") > -1) {
            femaleTotSum += ValueUtil.fixNumber(dsList.getValue(0, colNm));
        }
    });
    app.lookup("maleSum").value = maleTotSum;
    app.lookup("femaleSum").value = femaleTotSum;
}

/**
 * @param {String} unitCode
 */
function unitSetting_fn(unitCode){

    var grpLot = app.lookup("grpInfoMessage").getLayout();

    switch (unitCode) {
        
        case "U02" :
        case "U03" :
            /* 상담복지센터 학교밖센터만 표출*/
            grpLot.setRowVisible(1, true);
            break;
        default : 
            grpLot.setRowVisible(1, false);
            break;
    }
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    
    fn_callCommCd(); // 공통코드 조회
    unitSetting_fn(untTaskwk);
   
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종 추가*/
    if (e.property == "btnUseYn") {
        //        inqUseYn = e.newValue["INQ_BUTTON_USE_YN"];         //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
        //        dtlUseYn = e.newValue["DTL_INQ_BUTTON_USE_YN"];     //상세조회버튼사용여부
        //        mngUseYn = e.newValue["MNG_BUTTON_USE_YN"];       //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다      
        //        regUseYn = e.newValue["REG_BUTTON_USE_YN"];         //등록버튼사용여부
        //        mdfUseYn = e.newValue["MDFCN_BUTTON_USE_YN"];       //수정버튼사용여부
        //        delUseYn = e.newValue["DEL_BUTTON_USE_YN"];         //삭제버튼사용여부
        
        //        console.log(e.newValue);
    }
    
    /*---------------------------------------*/
    if (e.property == "type") {
        
        if (e.newValue == "READ") {
            
            msCrudType = "READ";
            
        } else if (e.newValue == "CREATE") {
            
            msCrudType = "CREATE";
            
            /* 신규row추가*/
            app.lookup("dsList").insertRow(0);
            
            /* 등록시 default 기본 setting*/
            app.lookup("dsList").setValue(0, "EDU_BGNG_YMD", vsToday);
            app.lookup("dsList").setValue(0, "EDU_END_YMD", vsToday);
            //            app.lookup("dsList").setValue(0, "EDU_BGNG_HR" , vsHour);
            //            app.lookup("dsList").setValue(0, "EDU_END_HR"  , vsHour);
            
            /* 접속한 종사자 정보 default 셋팅*/
            app.lookup("dsList").setValue(0, "PIC_NO", enfsnNo);
            app.lookup("dsList").setValue(0, "PIC_NM", userNm);
            app.lookup("dsList").setValue(0, "PIC_INST_NO", instNo);
            app.lookup("dsList").setValue(0, "PIC_INST_NM", instNm);
            
            /* 접속한 종사자 메뉴단위업무 default 셋팅*/
            app.lookup("dsList").setValue(0, "UNT_TASKWK_SE_CD", untTaskwk);
            
            // 화면 열릴시 대상자명 포커스
            util.Control.setFocus(app, "ipb1");
            
            fn_setDtlCrud(msCrudType);
        }
    } else if (e.property == "data") {
        
        msCrudType = "READ";
        app.lookup("dmSearch").build(e.newValue);
        doDetail(); // 상세조회
        
        fn_setDtlCrud(msCrudType);
    }
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    
    /* 2022-12-06 YOO.CHI.HOON 
     * 1. 팝업
        ==> 닫기버튼 추가. 닫기버튼의 위치는 팝업 하단 맨 오른쪽
       2. 목록에서 등록 및 상세 탭
        ==> 목록에서 등록 및 상세탭으로 들어갈시 같은 탭에서 동작하는건 오른쪽 맨 하단에 목록 버튼 추가
        ==> 등록 및 상세탭이 별도로 열리는 화면은 닫기버튼을 화면 하단 맨 오른쪽 위치
     */
    if (app.getRootAppInstance().hasAppMethod("getMenuPath")) {
        var voMenuInfo = util.Auth.getMenuInfo(app);
        
        var vsCallPage = voMenuInfo.get("URL_ADDR");
        
        vsCallPage = vsCallPage.replace(".clx", "");
        
        var mdiCn = app.getRootAppInstance().lookup("mdiCn");
        var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
        mdiCn.close(vcFindItem);
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    
    // 상세조회
    doDetail();
    fn_setDtlCrud("READ");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e) {
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    /* 지원사항*/
    /* 지원인원*/
    /* 교육결과*/
    if (!util.validate(app, "grpSprtInfo2")) return false; // 대상자정보    
            
    /* 사업자목록*/
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpBizIRegList")) return false; // 서비스사업    
    /* 실행사업자분류목록*/
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpExcnSrvcBizClList")) return false; // 실행서비스세부사업    
    
    var psTitle = "지역사회 인력양성 저장";
    var psMsgId = "지역사회 인력양성를 저장 하시겠습니까?";
    
    util.Msg.confirm(app, psMsgId, null, function() {
        
        //        doSave();
        var vcFileUpload = app.lookup("cmnsinglefileupload");
        vcFileUpload.send(doSave);
        
    }, function() {
        /*pfCancleCallbackFn*/
        
    }, psTitle);
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipbPicNmClick(e) {
    var sipbPicNm = e.control;
    
    var initValue = {
        "LINK_UNT_TASKWK_SE_CD": untTaskwk,
        "changeOnly": false
    };
    
    //종사자(담당자)검색
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
        
        var dialog = e.control;
        var picIdx = app.lookup("grdPic").getSelectedRowIndex();
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsPic = app.lookup("dsPic");
            
            for (var i = 0; i < dsPic.getRowCount(); i++) {
                var casePicNo = dsPic.getValue(i, "CASE_PIC_NO");
                if (casePicNo == voReturnVal.getValue("MEMBER_NO")) {
                    util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                    return;
                }
            }
            
            //리턴값 설정
            dsPic.setValue(picIdx, "PIC_NM_ENCPT", voReturnVal.getValue("FLNM")); //종사자명(FLNM_ENCPT)
            dsPic.setValue(picIdx, "CASE_PIC_NO", voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
            dsPic.setValue(picIdx, "PIC_INST_NM", voReturnVal.getValue("INST_NM")); //기관명(INST_NM)
            dsPic.setValue(picIdx, "PIC_INST_NO", voReturnVal.getValue("INST_NO")); //기관번호(INST_NO)
            dsPic.setValue(picIdx, "PCHPRS_YN", "N"); //주 담당자 여부
            
            util.Control.redraw(app, "grpInsert");
            
        }
    }, initValue);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipbPicNmClear(e) {
    var sipbPicNm = e.control;
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipbExcnBizNmClick(e) {
    var sipbExcnBizNm = e.control;
    
    var selIdx = app.lookup("grdBizReg").getSelectedRowIndex();
    
    if (msCrudType == "CREATE" || msCrudType == "UPDATE") {
        
        //사업등록TAB 실행사업명 검색팝업 호출
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcExcnBizListPop", "실행사업 조회", 1280, 700, function(e) {
            
            var dialog = e.control;
            var voReturnVal = dialog.returnValue;
            
            if (!ValueUtil.isNull(voReturnVal)) {
                var dsBizReg = app.lookup("dsBizReg");
                
                for (var i = 0; i < dsBizReg.getRowCount(); i++) {
                    var srvcExcnBizNo = dsBizReg.getValue(i, "SRVC_EXCN_BIZ_NO");
                    if (srvcExcnBizNo == voReturnVal["SRVC_EXCN_BIZ_NO"]) {
                        util.Msg.alert(app, "해당 실행사업이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }
                //리턴값 설정
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NO", voReturnVal["SRVC_BIZ_NO"]); //서비스사업번호
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NM", voReturnVal["SRVC_BIZ_NM"]); //서비스사업명
                dsBizReg.setValue(selIdx, "BIZ_YR", voReturnVal["BIZ_YR"]); //사업연도
                dsBizReg.setValue(selIdx, "BIZ_CL_SE_CD", voReturnVal["BIZ_CL_SE_CD"]); //사업분류구분코드
                dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //실행사업번호
                dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //실행사업명
                dsBizReg.setValue(selIdx, "BIZ_BGNG_YMD", voReturnVal["BIZ_BGNG_YMD"]); //사업시작일자
                dsBizReg.setValue(selIdx, "BIZ_END_YMD", voReturnVal["BIZ_END_YMD"]); //사업종료일자
                
                util.Control.redraw(app, "grpContsDef");
            }
        });
    }
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipbExcnBizNmClear(e) {
    var sipbExcnBizNm = e.control;
    
    var selIdx = app.lookup("grdBizReg").getSelectedRowIndex();
    var dsBizReg = app.lookup("dsBizReg");
    
    dsBizReg.deleteRow(selIdx);
    
    //    dsBizReg.setValue(selIdx, "BIZ_YR"              , null);           //사업연도
    //    dsBizReg.setValue(selIdx, "BIZ_CL_SE_CD"        , voReturnVal["BIZ_CL_SE_CD"]);     //사업분류구분코드
    //    dsBizReg.setValue(selIdx, "SRVC_BIZ_NO"         , voReturnVal["SRVC_BIZ_NO"]);      //서비스사업번호
    //    dsBizReg.setValue(selIdx, "SRVC_BIZ_NM"         , voReturnVal["SRVC_BIZ_NM"]);      //서비스사업명
    //    dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NO"    , voReturnVal["SRVC_EXCN_BIZ_NO"]); //실행사업번호
    //    dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NM"    , voReturnVal["SRVC_EXCN_BIZ_NM"]); //실행사업명
    //    dsBizReg.setValue(selIdx, "BIZ_BGNG_YMD"        , voReturnVal["BIZ_BGNG_YMD"]);     //사업시작일자
    //    dsBizReg.setValue(selIdx, "BIZ_END_YMD"         , voReturnVal["BIZ_END_YMD"]);      //사업종료일자    
    
    app.lookup("grdBizReg").redraw();
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipbEcnSrvcDtlNmClick(e) {
    var sipbEcnSrvcDtlNm = e.control;
    
    var selIdx = util.Grid.getIndex(app, "grdExcnSrvcBizClList");
    
    var voInitValue = {
        "UNT_TASKWK_SE_CD": untTaskwk
    };
    var dsExcnSrvcBizClList = app.lookup("dsExcnSrvcBizClList");
    
    //프로그램조회
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/detaiaBizListPop", "세부사업목록조회", 1300, 648, function(e) {
        
        //콜백함수
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            for (var i = 0; i < dsExcnSrvcBizClList.getRowCount(); i++) {
                var ExcnSrvcExcnBizNo = dsExcnSrvcBizClList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NO");
                if (ExcnSrvcExcnBizNo == voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]) {
                    util.Msg.alert(app, "해당 세부사업이 존재합니다.\n다시 선택해주십시요.");
                    return;
                }
            }
            
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_YR", voReturnVal["BIZ_YR"]); // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_CL_SE_CD", voReturnVal["BIZ_CL_SE_CD"]); // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_BIZ_CL_NO", voReturnVal["EXCN_SRVC_BIZ_CL_NO"]); // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "SRVC_BIZ_NM", voReturnVal["SRVC_BIZ_NM"]); // 실행서비스사업분류명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NO", voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]); // 실행서비스세부사업번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NM", voReturnVal["EXCN_SRVC_DETAIA_BIZ_NM"]); // 실행서비스세부사업명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_BGNG_YMD", voReturnVal["BIZ_BGNG_YMD"]); // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_END_YMD", voReturnVal["BIZ_END_YMD"]); // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BGT_EXCN_AMT", voReturnVal["BGT_EXCN_AMT"]); // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_CL_SE_CD", voReturnVal["EXCN_SRVC_DETAIA_BIZ_CL_SE_CD"]); // 삭제여부
            
            util.Control.redraw(app, "grdExcnSrvcBizClList");
        }
    }, voInitValue);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipbEcnSrvcDtlNmClear(e) {
    var sipbEcnSrvcDtlNm = e.control;
    
    var selIdx = app.lookup("grdExcnSrvcBizClList").getSelectedRowIndex();
    app.lookup("grdExcnSrvcBizClList").setRowState(selIdx, cpr.data.tabledata.RowState.DELETED);
    
    app.lookup("grdExcnSrvcBizClList").redraw();    
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe1ValueChange(e) {
    var nbe1 = e.control;
    
    setSumNope();
}