/************************************************
 * @파일명 : trmnAprvAftrModify.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 6. 22. 오전 11:23:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자 번호
var instNm  = util.Auth.getUserInfo(app, "INST_NM"); // 기관명
var instNo  = util.Auth.getUserInfo(app, "INST_NO"); // 기관 번호

var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명

var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", "");
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");

var msCrudType = '';

/* 버튼권한 제어*/
var inqUseYn = "";     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = "";     //상세조회버튼사용여부
var regUseYn = "";    //등록버튼사용여부
var mdfUseYn = "";    //수정버튼사용여부
var delUseYn = "";    //삭제버튼사용여부
var mngUseYn = "";    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다

var aftfctMngYn = "";
var atfcMngCnt = 0;

var updateAuth = "";
var upperInstYn = "N";
var upperInstNo = "";

var caseTrmnNo = "";    // 리스트에서 받아온 승인된 사례종결 번호
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    if(psStatus == undefined || psStatus == null){
        psStatus = "read";
    }    

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    var cmb1 = app.lookup("cmb1");
            var cmb3 = app.lookup("cmb3");
            var dsTrmnCsSeCd = app.lookup("dsTrmnCsSeCd");
            if(cmb1.value == "12"){ // 사례취소
                dsTrmnCsSeCd.setFilter("ADDTNG_MNG_VALUE1 == 'Y'");
            } else { // 종결
                dsTrmnCsSeCd.clearFilter();
            }
            
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
		
        // 개인정보업로드 파일 조회            
        app.lookup("cmnMultifileupload").getFiles();		
		
//		console.log(app.lookup("dsCaseTrmnList").getRowDataRanged());
		
		/* 사후관리여부*/
		aftfctMngYn = app.lookup("dsCaseTrmnList").getValue(0, "AFTFCT_MNG_YN");
		
        if(untTaskwk == "U07"){
            if(app.lookup("dsCaseTrmnList").getValue(0, "MIND_MDCINE_DSCSN_CN") == null || app.lookup("dsCaseTrmnList").getValue(0, "MIND_MDCINE_DSCSN_CN") == ""){
                app.lookup("txa3").value = "관찰평가 : \n\n사례관리 개입 : \n\n개입효과 : "            
            }
        }	   
        
        trmnSeCd();
        
		util.Control.redraw(app, "grpData");
		
		fn_setDtlCrud("READ");
	});
}

/**
 * 사례담당자 조회 
 */
function doPic(psStatus){
    util.DataMap.setValue(app, "dmParamInstNo", "INST_NO"         , instNo);
    util.DataMap.setValue(app, "dmParamInstNo", "UNT_TASKWK_SE_CD", untTaskwk);
    
     /* 담당자권한목록 담당자의 상위기관 조회*/
    util.Submit.send(app, "subUpInst", function(pbSuccess){
        
//        console.log(app.lookup("dsUpperInstList").getRowDataRanged());
    }); 
    
	//조회 서브미션 호출
	util.Submit.send(app, "subPic", function(pbSuccess){
		if(pbSuccess) {
		    for(var i=0; i<app.lookup("dsPic").getRowCount(); i++){
		        
		        var picNo     = app.lookup("dsPic").getValue(i, "CASE_PIC_NO");
		        var picInstNo = app.lookup("dsPic").getValue(i, "PIC_INST_NO");
		        /* 담당자권한 : 종결에 권한 승인이 되어 있는 담당자만 수정 가능*/
		        if(enfsnNo == picNo){
    		        
    		        var trmnYn = app.lookup("dsPic").getValue(i, "TRMN_AUTHRT_YN");

                   if(trmnYn == "Y"){
//		                console.log("종결권한여부.Y=[" + trmnYn + "]");
//		                console.log("사후관리여부=[" + aftfctMngYn + "]");
		                
                        util.Control.setVisible(app, true,  ["btnUpdate"]);
                        updateAuth = trmnYn;  
                        
                        upperInstYn = "";                        
                        
                   }
		              
		        } else {
		            
		          console.log("담당자목록권한에 없을때 추가요건 로직구성");
		        /* 2023-07-25 이충수수석 종결수정 추가요청(내일이룸, 이주배경)
                - 내일이룸, 이주배경
                - 로그인 사용자의 기관 기준으로 바로 1단계 하위기관의 종결상세화면에서 수정버튼을 보이게 함(수정이 가능하게 함)
                - 수정후 저장시 작성자(로그인사용자)가 해당 사례 내 담당자에 없으면 담당자에 자동으로 추가 시켜서 저장
                -개발원
                - 해당 목록내 종결 상세화면에서 수정버튼이 무조건 보이게 함
                - 수정후 저장시 작성자(로그인사용자)가 해당 사례 내 담당자에 없으면 담당자에 자동으로 추가 시켜서 저장*/	
                    
                    /* 한국청소년상담복지개발원*/
                    if( 1000000949 === instNo ){
                      console.log("접속한종사자의기관=[" + instNo + "]");                        
                        
                        upperInstYn = "Y";
                        util.Control.setVisible(app, true,  ["btnUpdate"]);
                        
                    /* 단위업무구분코드 U09 : 이주배경 , U10 : 내일이룸*/    
                    }else if("U09" === untTaskwk || "U10" === untTaskwk){
                        console.log("이주배경 or 내일이룸");
                        
                        var dsPic = app.lookup("dsPic");
                        
                        var dataSet = app.lookup("dsUpperInstList");
                        var rowCnt  = dataSet.getRowCount();
                        
                        if(rowCnt > 0){
                            
                            for(var i=0; i<rowCnt; i++){
                                
                                /* 로그인한 사용자의 기관 기준 1단계 하위기관 check*/
                                var InstNoS = dataSet.getValue(i, "INST_NO");
                                
                                if(InstNoS == picInstNo){
                                    
                                    upperInstYn = "Y";                                    
                                    util.Control.setVisible(app, true,  ["btnUpdate"]);
                                }
                            }
                        }                        
                    }
		        }
		    }
		}
	});
}

/**
 * 사후관리 목록조회 
 */
function doAtfcMng(psStatus) {

    util.DataSet.clear(app, "dsAftfctMngList");

    //사후관리등록 목록조회
    util.Submit.send(app, "subAftfctMngList" , function(pbSuccess) {
        if(pbSuccess) {
            var dsAftfctMngList = app.lookup("dsAftfctMngList");
            var aftfcSrvcSeCd = dsAftfctMngList.getValue(0, "AFTFCT_SRVC_SE_CD");
            
            /* 사후관리목록에 한건이상 등록되어 있을시 사후관리여부 아니오로 수정 불가함*/
//            console.log("사후관리등록건수=[" + atfcMngCnt + "]");
            atfcMngCnt = dsAftfctMngList.getRowCount();
        }
    });

    //사후관리종결 목록조회
    util.Submit.send(app, "subAftfctTrmnList", function(pbSuccess) {
        if(pbSuccess) {
            util.Submit.send(app, "subDetailInfo", function(pbSuccess) {
                
            });                    
        }
    });
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
		    
			doList("save");
            doPic(); // 사례담당자조회
            doAtfcMng(); // 사후관리조회			
		}
	});
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
//    console.log(psType);
    
    if (psType == "READ") {
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        
        util.Control.setVisible(app, false, ["btnSave", "btnRestore", "btnDelete", "btnList"]);     /* 저장, 취소, 삭제, 목록*/
        
        /* 사후관리여부 '아니오' 수정가능*/
        if(aftfctMngYn == "N"){
//            util.Control.setVisible(app, true,  ["btnUpdate"]);                   /* 수정*/
        }
        
        util.Control.setVisible(app, true,  ["btnOneScreen"]);              /* 원스크린*/
        
    } else {
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);            /* 저장, 취소*/
            util.Control.setVisible(app, false, ["btnUpdate", "btnRestore", "btnOneScreen", "btnList"]);  /* 수정, 취소, 원스크린, 목록*/
            
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);          /* 저장, 취소*/
            util.Control.setVisible(app, false, ["btnUpdate", "btnList"]);          /* 수정, 목록*/ 
            util.Control.setVisible(app, true, ["btnOneScreen"]);                   /* 원스크린*/            
            
            util.Control.setReadOnly(app, false, ["grpData"]);
        }
    }
    
    util.Control.redraw(app, "grpData");
    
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

function setDsPicRowCnt() {

    app.lookup("comGridTitle1").setAppProperty("rowCount",0);    
    app.lookup("comGridTitle1").setAppProperty("rowCount", app.lookup("dsPic").getRowCount());
}

function unitSetting_fn(unitCode){
    
    fn_callCommCd();

    if (ValueUtil.isNull(unitCode)) return false;
    
    var grpFormLot = app.lookup("grp4").getLayout();
    
    // 2022-11-09 YOO.CHI.HOON 단위업무별 셋팅 정리 변경    
    switch (unitCode) {
        
        case "U07":
            grpFormLot.setRowVisible(4, true);
            app.lookup("opt8").value = "관찰평가, \n사례관리 개입 및\n개입효과";        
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
function onBodyInit(e){
    
    unitSetting_fn(untTaskwk);
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	var cmb1 = app.lookup("cmb1");
    var cmb3 = app.lookup("cmb3");
    var dsTrmnCsSeCd = app.lookup("dsTrmnCsSeCd");
    console.log("cmb1 = ", cmb1.value);
    if(cmb1.value == "12"){ // 사례취소
        dsTrmnCsSeCd.setFilter("ADDTNG_MNG_VALUE1 == 'Y'");
    } else { // 종결
        dsTrmnCsSeCd.clearFilter();
    }
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종 추가*/
//    if(e.property == "btnUseYn"){
//        inqUseYn = e.newValue["INQ_BUTTON_USE_YN"];         //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
//        dtlUseYn = e.newValue["DTL_INQ_BUTTON_USE_YN"];     //상세조회버튼사용여부
//        mngUseYn = e.newValue["MNG_BUTTON_USE_YN"];       //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다      
//        regUseYn = e.newValue["REG_BUTTON_USE_YN"];         //등록버튼사용여부
//        mdfUseYn = e.newValue["MDFCN_BUTTON_USE_YN"];       //수정버튼사용여부
//        delUseYn = e.newValue["DEL_BUTTON_USE_YN"];         //삭제버튼사용여부
//        
//        console.log(e.newValue);
//    }   

    if (e.property == "type") {
        
        if (e.newValue == "READ") {
            
            msCrudType = "READ";
            
        } else if (e.newValue == "CREATE") {
            
            msCrudType = "CREATE";
            
            
        }
    } else if (e.property == "data") {
        
        app.lookup("dmParam").build(e.newValue);
        app.lookup("dmSearch").build(e.newValue);
        msCrudType = "READ";
        caseTrmnNo = e.newValue["CASE_TRMN_NO"];
        console.log("caseTrmnNo = ", caseTrmnNo);
        doList(); // 사례종결조회
        doPic(); // 사례담당자조회
        doAtfcMng(); // 사후관리조회

    }
    
//    fn_setDtlCrud(msCrudType);   
    
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput5Search(e){
    
    var comSearchInput5 = e.control;
    
    var nIdx     = util.Grid.getIndex(app, "grdPic");
    var rowState = util.DataSet.getRowStateString(app, "dsPic", nIdx);   
    
    var appid       = "app/itgcms/syscmmn/popup/WorkerMulti";
    var headerTitle = "종사자검색";
    var width       = 1140;
    var height      =  760;
    
    var unitCode    = untTaskwk;
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : unitCode};      
        
        util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

            var dsPic = app.lookup("dsPic");

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;
            
            if (!ValueUtil.isNull(voReturnVal)) {
                for(var i=0; i < voReturnVal.getRowDataRanged().length; i++) {
                    
                    var rowDatas = voReturnVal.getRowDataRanged();
                    
                    for(var j=0; j< dsPic.getRowCount(); j++) {
                        var sCasePicNmEncpt  = dsPic.getValue(j, "CASE_PIC_NM_ENCPT");
                        var sCasePicNo       = dsPic.getValue(j, "CASE_PIC_NO");

                        if(sCasePicNmEncpt  == rowDatas[i]["FLNM"] &&
                           sCasePicNo       == rowDatas[i]["MEMBER_NO"]) {
                            util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                            return;
                        }
                    }

                    var cnt = -1;
                    if(i == 0) {
                        cnt = nIdx;
                    } else {
                        app.lookup("dsPic").addRow();
                        var cnt = util.Grid.getRowCount(app, "grdPic")-1;
                    }
                    
                    app.lookup("dsPic").setValue(cnt, "PIC_DSGN_YMD"    , vsToday);
                    app.lookup("dsPic").setValue(cnt, "UNT_TASKWK_SE_CD", untTaskwk);                        
                    
                    app.lookup("dsPic").setValue(cnt, "CASE_PIC_NM_ENCPT"  , rowDatas[i]["FLNM"]);         
                    app.lookup("dsPic").setValue(cnt, "CASE_PIC_NO"        , rowDatas[i]["MEMBER_NO"]);    
                    app.lookup("dsPic").setValue(cnt, "PIC_INST_NM"        , rowDatas[i]["INST_NM"]);                     
                    app.lookup("dsPic").setValue(cnt, "PIC_INST_NO"        , rowDatas[i]["INST_NO"]);   
                    
                    app.lookup("dsPic").setValue(cnt, "CASE_MNG_NO"        , app.lookup("dsCaseTrmnList").getValue(0, "CASE_MNG_NO").toString());   
                    app.lookup("dsPic").setValue(cnt, "CASE_MNG_ODRNO"     , app.lookup("dsCaseTrmnList").getValue(0, "CASE_MNG_ODRNO").toString());   
                    
                    app.lookup("dsPic").setValue(cnt, "REG_AUTHRT_YN"      , "Y");   
                    app.lookup("dsPic").setValue(cnt, "PLAN_AUTHRT_YN"     , "Y");   
                    app.lookup("dsPic").setValue(cnt, "EXCN_AUTHRT_YN"     , "Y");   
                    app.lookup("dsPic").setValue(cnt, "TRMN_AUTHRT_YN"     , "Y");   
                    app.lookup("dsPic").setValue(cnt, "AFTFCT_AUTHRT_YN"   , "Y");  
                    app.lookup("dsPic").setValue(cnt, "PCHPRS_YN", "N");                         
                    app.lookup("dsPic").setValue(cnt, "OUTC_AUTHRT_YN"   , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? 'Y' : 'N'); //성과권한여부
                    
                }
                util.Control.redraw(app, "grdPic");
                util.Grid.selectRow(app, "grdPic", 0, false);
                
                setDsPicRowCnt();                    
            }
        }, initValue);        
}
    

/*
 * "원스크린" 버튼(btnOneScreen)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnOneScreenClick(e){
    var btnOneScreen = e.control;
    
    var sTrprInfoNo = util.DataSet.getValue(app, "dsCaseTrmnList", 0, "TRPR_INFO_NO");
    if(ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : sTrprInfoNo};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);    
}

/*
 * "대상자정보" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var sTrprInfoNo = util.DataSet.getValue(app, "dsCaseTrmnList", 0, "TRPR_INFO_NO");
    if(ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "READ_ONLY";  // 화면속성 설정 
    var voInitValue   = {"type" : type,
                         "TRPR_INFO_NO" : sTrprInfoNo
                        };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){
            
        }
        
    }, voInitValue);        
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    var dsPic = app.lookup("dsPic");
    var addPic = true;
    for(var i = 0; i < dsPic.getRowCount(); i++){
        if(dsPic.getValue(i, "CASE_PIC_NO") == enfsnNo){
            addPic = false;
        }
    }
    /* upperInstYn : 'Y'*/
    if("Y" == upperInstYn){
        if(addPic){
            var picRowData = {
                    "CASE_PIC_NO"         : enfsnNo,
                    "CASE_MNG_NO"         : util.DataSet.getValue(app, "dsCaseTrmnList", 0, "CASE_MNG_NO"),
                    "CASE_MNG_ODRNO"      : util.DataSet.getValue(app, "dsCaseTrmnList", 0, "CASE_MNG_ODRNO"),
                    "PCHPRS_YN"           : "N",
                    "PCHPRS_DSGN_YMD"     : "",
                    "PCHPRS_CNCLTN_YMD"   : "",
                    "PIC_DSGN_YMD"        : vsToday,
                    "PIC_CNCLTN_PRCS_YMD" : "",
                    "PIC_INST_NO"         : instNo,
                    "REG_AUTHRT_YN"       : "Y",
                    "PLAN_AUTHRT_YN"      : "Y",
                    "EXCN_AUTHRT_YN"      : "Y",
                    "OUTC_AUTHRT_YN"      : "Y",
                    "TRMN_AUTHRT_YN"      : "Y",
                    "AFTFCT_AUTHRT_YN"    : "Y",
                    "PIC_AUTHRT_SE_CD"    : "",
                    "CASE_PIC_NM_ENCPT"   : userNm,
                    "PIC_INST_NM"         : instNm,
                    
            }; 
            
            app.lookup("dsPic").addRowData(picRowData);   
        }        
    }    
    
    fn_setDtlCrud("UPDATE");    
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    // 상세조회
    doList(); // 상세조회
    doPic(); // 상세조회
    
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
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
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    
    //담당자 체크
    var dsPic = app.lookup("grdPic").dataSet;
    if(dsPic.getRowCount() == 0) {
        util.Msg.alert(app, "주담당자를 입력해주십시요.");
        return false;
    } else {
        if(dsPic.getRowCount() == dsPic.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
            util.Msg.alert(app, "주담당자는 반드시 1명 선택해 주어야 합니다.");
            return false;
        }

        var nPchprsCnt = 0;
        for(var i=0; i<dsPic.getRowCount(); i++) {
            if(dsPic.getRowState(i) != cpr.data.tabledata.RowState.DELETED) {
                if(dsPic.getValue(i, "PCHPRS_YN") == "Y") {
                    nPchprsCnt++;
                }
            }
        }

        if(nPchprsCnt == 0) {
            util.Msg.alert(app, "주담당자는 반드시 1명 선택해 주어야 합니다.");
            return false;
        } else if(nPchprsCnt > 1) {
            util.Msg.alert(app, "주담당자는 한명만 등록할 수 있습니다.");
            return false;
        }    
    }
    
    
    /* 사후관리 등록 1건이상*/
    var rdb1 = app.lookup("rdb1");
    if(atfcMngCnt >= 1){
        
        if(rdb1.value == 'N'){
            
            var psTitle = "사후관리 등록";
            var psMsgId = "사후관리가 " + atfcMngCnt.toString() + "건\n등록되어 있어 사후관리여부를 아니오로 수정 불가합니다.";
            
            util.Msg.alert(app, psMsgId, null, function(){
                
            }, psTitle);
            return false;
        }
    }
    
    if (!util.validate(app, "grp4")) return false; // 종결상세정보    
    
    var vcMultifileUpload = app.lookup("cmnMultifileupload");
            
           var psMsgId = "종결 수정을 저장 하시겠습니까?"; 
                            
            util.Msg.confirm(app, psMsgId, null, function() {
                vcMultifileUpload.send(doSave);
            }, function() {
                return false;
            }, "저장확인");
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    
    trmnSeCd();   
}


function trmnSeCd(){
    
    var sttsVal = app.lookup("cmb3").value;

    var sDrctInptYn = util.DataSet.getCondValue(app, "dsTrmnCsSeCd", "CMMNS_CD_VALUE == '" + sttsVal + "'", "ADDTNG_MNG_VALUE1"); //직접입력여부
    if(sDrctInptYn == "Y") {
        util.Control.setReadOnly(app, false, "ipb7");
        util.Control.setUserAttr(app, "ipb7", "required", "Y");        
        util.Control.setFocus(app, "ipb7");
    } else {
        util.Control.setReadOnly(app, true , "ipb7");
        util.Control.setUserAttr(app, "ipb7", "required", "N");
        util.Control.setValue(app, "ipb7", "");  
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    var cmb4 = e.control;
    var nRow = app.lookup("grdPic").getSelectedRowIndex();
    var dsPic = app.lookup("dsPic");
    if(dsPic.getValue(nRow, "PCHPRS_YN") == "Y"){
        dsPic.setValue(nRow, "TRMN_AUTHRT_YN", "Y");
        dsPic.setValue(nRow, "AFTFCT_AUTHRT_YN", "Y");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = app.lookup("cmb1");
    var dsTrmnCsSeCd = app.lookup("dsTrmnCsSeCd");
    app.lookup("cmb3").value = "";
    app.lookup("ipb7").value = "";
    util.Control.setReadOnly(app, true , "ipb7");
    if(cmb1.value == "12"){ // 사례취소
        dsTrmnCsSeCd.setFilter("ADDTNG_MNG_VALUE1 == 'Y'");
    } else {
        dsTrmnCsSeCd.clearFilter();
    }
}
