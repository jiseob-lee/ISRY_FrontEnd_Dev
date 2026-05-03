/************************************************
 * @파일명 : linkOutsdMohwTrprRqstRcpt.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 9. 29. 오전 9:05:42
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util           = createCommonUtil();
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)

var userId         = util.Auth.getUserInfo(app, "USER_ID");  // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM");  // 사용자명
var userContacts   = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무
var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");       // 단위업무

var msCrudType     = "READ";
var sEsbStatus     = "";        // 연계상태
var sRrnoValYn     = "";        // 주민번호값 여부

// TEST 용 (저장시)
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호
var sWrdTelNo     = (util.Auth.getUserInfo(app, "WRD_TELNO")) == null ? "" : (util.Auth.getUserInfo(app, "WRD_TELNO").replace("-", "").replace("-", ""));
var sMblNo        = (util.Auth.getUserInfo(app, "MOBILE"))    == null ? "" : (util.Auth.getUserInfo(app, "MOBILE").replace("-", "").replace("-", ""));

var moPgmVisibleRowIdx = {
    "def"  : [2, 3, 4, 5, 6, 7], 
    "001"  : [2, 3, 4, 5],
    "002"  : [2, 3, 4, 5]
};

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
	    
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
		
        app.lookup("dsCAB110Save").insertRowData(0);  		

		var sSrvRqstPrcsDcd = app.lookup("dsCAB110Save").getValue(0, "SRV_RQST_PRCS_DCD"); /* 서비스의뢰처리구분*/
		if(sSrvRqstPrcsDcd == '' || sSrvRqstPrcsDcd == null){
    		 app.lookup("dsCAB110Save").setValue(0, "SRV_RQST_PRCS_DCD", "001");
		}
//		selectSrvRqstPrcsDcd(sSrvRqstPrcsDcd);
		
		// 서비스의뢰접수결과 CAB100 주민번호 여부 확인 
        var sTrprRrno      = app.lookup("dsCAB100").getValue(0, "TRPR_RRNO");             /* 대상자주민등록번호*/
        var sTrprRrnoEncpt = app.lookup("dsCAB100").getValue(0, "TRPR_RRNO_ENCPT");       /* 대상자주민등록번호암호화*/		
		// 주민번호가 들어온경우 (단 주민번호는 필수가 아님)
		if (rrnoValChk(sTrprRrno) == "Y"){
//		    console.log("주민번호 로드");
		    app.lookup("dsCAB100").setValue(0, "TRPR_BRDT"       , rrnoBrdtChk(sTrprRrno));      /* 생년월일 */
		    app.lookup("dsCAB100").setValue(0, "TRPR_RRNO_SEX_CD", rrnoSxdcChk(sTrprRrno));      /* 성별*/
		}
		
        /*
         * 의뢰접수결과의 연계상태가 “Y”이면 수정이 불가능 함
            외부연계(복지부연계, 병무청연계) 관련 연계상태 구분값에 대하여 정리하여 보내드립니다.
            
            수신(외부 --> 여가부)
            ==> 연계상태(ESB_STATUS) : 'S' ==> 여가부에서 아직 연계완료되지 않은건
            ==> 관련 연계데이터에 대한 수신이 완료되면 "Y'로 업데이트
            
            발신(여가부 --> 외부)
            ==> 연계상태(ESB_STATUS) : 'N'으로 insert 시에 넣음
            ==> 연계 발신이 완료되면 솔루션에서 "S'로 업데이트 예정
             * 
         */
        // 서비스의뢰접수결과 dsCAB100 연계상태    
         sEsbStatus = app.lookup("dsCAB100").getValue(0, "CAB110_ESB_STATUS");
//         console.log("서비스접수결과 연계상태=[" + sEsbStatus + "]");
         if (sEsbStatus != null){
             sEsbStatus = sEsbStatus.toUpperCase();
         }
         if (sEsbStatus == "" || sEsbStatus == null){
             
                // 결과접수 DataSet Object row Add // @TODO dataSet row추가
//                app.lookup("dsCAB110Save").insertRowData(0);     
                        
                // 서비스의뢰접수 정보에서 가져온 (의뢰처리서비스기관ID, 의뢰처리기관명, 의뢰처리기관담당자번호, 의뢰담당자성명) 셋팅
                var sInstNo        =  app.lookup("dsCAB100").getValue(0, "RQST_PRCS_SRV_INST_ID");
                var sInstNm        =  app.lookup("dsCAB100").getValue(0, "RQST_PRCS_SRV_INST_NM");
//                var sEnfsnNo       =  app.lookup("dsCAB100").getValue(0, "PRCS_RQST_PIC_ENFSN_NO");
//                var sInstPicNm     =  app.lookup("dsCAB100").getValue(0, "RQST_INST_PIC_FLNM");
//                var sInstPicTelNo  =  app.lookup("dsCAB100").getValue(0, "RQST_INST_PIC_TELNO");
               
                var sSrvInstId     =  app.lookup("dsCAB100").getValue(0, "RQST_SRC_INST_RSC_PRVSV_ID");
                var sSrvInstNm     =  app.lookup("dsCAB100").getValue(0, "RQST_RSC_PRVSV_NM");
                
                // 35. 처리원천기관자원제공서비스ID PRCS_SRC_INST_RSC_PRVSV_ID
                 util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_SRC_INST_RSC_PRVSV_ID" , sSrvInstId);   // 자원제공번호
                // 36. 처리자원제공서비스명 (화면 : 서비스제공자원명) PRCS_RSC_PRVSV_NM
                util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_RSC_PRVSV_NM"          , sSrvInstNm);   // 서비스제공 자원명                 
                
                // 5. 의뢰업무처리구분코드 RQST_TSKPRC_DCD (화면 : 의뢰결과구분) ( 서비스연계 : 600 ), 의뢰상담업무처리구분코드
                app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_DCD", "600");
                // 6. 의뢰업무처리구분명   RQST_TSKPRC_DNM 
                app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_DNM", "서비스연계");
                
                // 1. 서비스의뢰연계구분코드 SRV_RQST_LINK_DCD ( 기관의뢰신청 : 002 ) , 서비스의뢰 연계를 구분하는코드
                app.lookup("dsCAB110Save").setValue(0, "SRV_RQST_LINK_DCD", "002");
                
                // 2. 서비스의뢰처리구분코드 SRV_RQST_PRCS_DCD
                app.lookup("dsCAB110Save").setValue(0, "SRV_RQST_PRCS_DCD", '001');
                
                // 3. 서비스상담의뢰ID SRV_CNSRQ_ID ( 복지부 서비스접수 인터페이스 PK ) , 지자체에서 요청한 서비스의뢰신청ID
                app.lookup("dsCAB110Save").setValue(0, "SRV_CNSRQ_ID", app.lookup("dsCAB100").getValue(0, "SRV_CNSRQ_ID"));
                
                // 51. 연계시퀸스 ESB_SEQ
                app.lookup("dsCAB110Save").setValue(0, "ESB_SEQ"  , app.lookup("dsCAB100").getValue(0, "ESB_SEQ"));
                
                // 7. 의뢰기관유형상세코드  RQST_INST_TYP_DTL_CD , 의뢰를 처리한 기관의 유형을 표시하는 코드
                app.lookup("dsCAB110Save").setValue(0, "RQST_INST_TYP_DTL_CD", "K001");
                
                // 8. 의뢰기관유형상세명  RQST_INST_TYP_DTL_CD , 의뢰를 처리한 기관의 유형을 표시하는 코드
                app.lookup("dsCAB110Save").setValue(0, "RQST_INST_TYP_DTL_NM", "청소년안전망시스템");    
                
                // 의뢰접수결과 생성 (연계상태 : 'N') setting
                app.lookup("dsCAB110Save").setValue(0, "ESB_STATUS", "N");                 
                
                app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_ID"     , sInstNo);                
                app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_NM"     , sInstNm);
                app.lookup("dsCAB110Save").setValue(0, "PRCS_RQST_PIC_ENFSN_NO"    , enfsnNo);  
                app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_INST_PRCR_FLNM"  , userNm);  
                app.lookup("dsCAB110Save").setValue(0, "RQST_INST_PIC_MPNO"        , sMblNo);
                app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_INST_PRCR_TELNO" , sWrdTelNo);
                app.lookup("dsCAB110Save").setValue(0, "UNT_TASKWK_SE_CD"          , untTaskwk);
                
                /* 2023-03-29 복지부전달
                 * 1. 연계항목중에 서비스의뢰처리구분코드가 있는데, 하나는 처리결과 취소로 왔는데, 취소가 맞는지 확인이 필요하다. 취소를 여가부랑 하기로 한적이 없다.
                        001로 오는게 맞을 거 같다.
                    2. 서비스의뢰처리ID에 뒷자리가 3으로 끝나는게 왔는데, 서비스의뢰 처리결과 취소로 온 건인데, 
                        처리원천기관자원제공서비스ID가 누락되어있다.
                    3. 처리한 담당자와 담당자 전화번호는 안넘어오는건가 ?
                    4. 처리기관서비스 시작일자, 종료일자가 서비스제공시작 종료일자에 중복해서 넣어주면 된다.
                    5. 처리기관서비스처리결과내용이 의뢰업무처리내용에 같은 값으로 넣어주시면 된다.
                 */
                app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_PIC_FLNM"   , userNm);  
                app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_PIC_TELNO"  , (util.Auth.getUserInfo(app, "WRD_TELNO")) == null ? (util.Auth.getUserInfo(app, "MOBILE").replace("-", "").replace("-", "")) : (util.Auth.getUserInfo(app, "WRD_TELNO").replace("-", "").replace("-", "")));
                
                // 13. 의뢰처리일자 RQST_PRCS_YMD
                app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_YMD", vsToday);      
                                
            }else if (sEsbStatus == "N" || sEsbStatus == "Y" || sEsbStatus == "S"){
                
                util.Submit.send(app, "subCAB110", function(pbSuccess) {
                        
                    // 의뢰처리구분 SRV_RQST_PRCS_DCD :::::::::: 서비스의뢰접수 결과 의뢰처리결과상세코드=[60081 : 서비스신청대기 60082 : 서비스진행중 60083 : 서비스신청반려 60084 : 서비스완료] ::::::::::
                    var sRqstPrsltDtlCd  =  app.lookup("dsCAB110Save").getValue(0, "RQST_PRSLT_DTL_CD");
    //                        console.log(sRqstPrsltDtlCd);
                    
                    var vcGrdFomLot      = app.lookup("grpRqstResult1").getLayout();
                    if (sRqstPrsltDtlCd == "60081" || sRqstPrsltDtlCd == "60082"){
                    vcGrdFomLot.setRowVisible(2, true);
                    vcGrdFomLot.setRowVisible(3, true);
                    vcGrdFomLot.setRowVisible(4, true);
                    vcGrdFomLot.setRowVisible(5, true);
                    vcGrdFomLot.setRowVisible(7, false);
                        
                    }else if(sRqstPrsltDtlCd == "60083"){
                        
                    vcGrdFomLot.setRowVisible(7, true);
                    vcGrdFomLot.setRowVisible(2, false);
                    vcGrdFomLot.setRowVisible(3, false);
                    vcGrdFomLot.setRowVisible(4, false);
                    vcGrdFomLot.setRowVisible(5, false);
                    vcGrdFomLot.setRowVisible(6, false);
                    }
                    
               var proSttsL = app.lookup("dsCAB110Save").getValue(0, 'PROBM_STTS_LCLAS_SE_CD');     
               var proSttsM = app.lookup("dsCAB110Save").getValue(0, 'PROBM_STTS_MLSFC_SE_CD');     
               var proSttsS = app.lookup("dsCAB110Save").getValue(0, 'PROBM_STTS_SCLAS_SE_CD');     
               var proCasL  = app.lookup("dsCAB110Save").getValue(0, 'PROBM_CAS_LCLAS_SE_CD');     
               var proCasS  = app.lookup("dsCAB110Save").getValue(0, 'PROBM_CAS_SCLAS_SE_CD');     
               var proEtc   = app.lookup("dsCAB110Save").getValue(0, 'PROBM_CAS_ETC_CN');     
               
               /* 문제상태및원인 open*/     
               openProbmCbmBox(proSttsL, proSttsM, proSttsS, proCasL, proCasS, proEtc);                    
                        
                });                
            }
            // 화면 readOnly, 하단버튼 Visible 설정        
            fn_setDtlCrud("READ");         
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
            app.lookup("dmSearch").setValue("SRV_RQST_PRCS_ID", app.lookup("subSave").getMetadata("SRV_RQST_PRCS_ID"));
            
			doList("save");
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
            
            // 단위업무구분코드 
            var uniCodeArr = [];
            var voDsYngbgs = app.lookup("dsYNGBGS_STTS_LCLAS_SE_CD");
            for (var idx = 0; idx < voDsYngbgs.getRowCount(); idx++){
                    var uniCode = voDsYngbgs.getRowData(idx).ADDTNG_MNG_VALUE2;
                    uniCodeArr.push(uniCode);
            }
            if (uniCodeArr.indexOf(untTaskwk) >= 0) {
                voDsYngbgs.setFilter("getValue('ADDTNG_MNG_VALUE2') == '" + untTaskwk + "'");
            } else if (uniCodeArr.indexOf(untTaskwk) == -1) {
                
                voDsYngbgs.setFilter("getValue('ADDTNG_MNG_VALUE2') == '" + "" + "'");
            }
            
        /* 공통코드 미지원 필터(삭제, 미지원)*/ 
        /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
        var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
        var vcRdoList = AppUtil.getComponentList(app, "grpData", "radiobutton");
        var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0"; 
        
        for (var idx = 0; idx < vcCmbList.length; idx++){
            
            var vcCmbId    = vcCmbList[idx].id;
            var vcCmbCtrol = app.lookup(vcCmbId);
            
            var cmbFbl  = vcCmbCtrol.fieldLabel;
            var cmbText = vcCmbCtrol.text;
    
             /* 코드필터*/
            if(vcCmbId != "" && vcCmbId != null){
                 vcCmbCtrol.filterExp = filterExp;
            }   
        }          
        for (var idx = 0; idx < vcRdoList.length; idx++){
            
            var vcRdoId    = vcRdoList[idx].id;
            var vcRdoCtrol = app.lookup(vcRdoId);
            
            var rdoFbl  = vcRdoCtrol.fieldLabel;
            var rdoText = vcRdoCtrol.text;
    
             /* 코드필터*/
            if(vcRdoId != "" && vcRdoId != null){
                 vcRdoCtrol.filterExp = filterExp;
            }   
        }             
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
    fn_callCommCd(); // 공통코드 조회
    
    if (psType == "READ") {
        
        msCrudType = "READ";
//        app.lookup("ipb_MSNGR_ID").style.addClass("non-readonly");
        // 대상자주민번호가 필수가 아니기 때문에 주민번호가 들어오지 않을 경우 서비스의뢰접수결과 저장시 성별을 선택해야하기위해 각각 readOnly 설정
        // 주민번호가 들어올경우는 주민번호 7번째 자리로 남,여 성별 구분하여 설정
        // 주민번호 값 여부 
        switch(sRrnoValYn){
            case "Y":
                util.Control.setReadOnly(app, true, ["grpTrprInfo","grpRqstAplyInfo","grpRqstPic","grpRqstResultList"]);    // 대상자정보, 의뢰신청정보, 의뢰담당자, 의뢰결과목록
                break;
            case "N":
                util.Control.setReadOnly(app, false, ["cmb_TRPR_RRNO_SEX_CD"]);
                util.Control.setReadOnly(app, true, ["opt_TRPR_FLNM", "opt_TRPR_RRNO", "dti_TRPR_BRDT", "cmb_TRPR_RRNO_SEX_CD","opt_TRPR_TELNO", "opt_TRPR_MPNO", "opt_TRPR_RDNM_ZIP", "opt_TRPR_RDNMADR", "opt_TRPR_RDNM_DTLADR", "rdb_TRPR_PRVC_PVAGR_YN"]);                
                util.Control.setReadOnly(app, true, ["grpRqstAplyInfo","grpRqstPic","grpRqstResultList"]);    // 의뢰신청정보, 의뢰담당자, 의뢰결과목록
                break;
            default :
                util.Control.setReadOnly(app, true, ["grpTrprInfo","grpRqstAplyInfo","grpRqstPic","grpRqstResultList"]);    // 대상자정보, 의뢰신청정보, 의뢰담당자, 의뢰결과목록
                break;
        }
        
        // 연계상태
        if (sEsbStatus == "S" || sEsbStatus == "Y"){
            util.Control.setReadOnly(app, true  , ["grpRqstResult1"]);
            util.Control.setVisible(app,  false , ["btnSave", "btnUpdate", "btnRestore"]); // 저장, 수정, 취소
        }else if (sEsbStatus == "N"){
            util.Control.setReadOnly(app, true , ["grpRqstResult1"]);
            util.Control.setVisible(app,  true  , ["btnUpdate"]); // 수정          
            util.Control.setVisible(app,  false , ["btnSave", "btnRestore"]); // 저장, 취소          
        }else if (sEsbStatus == "" || sEsbStatus == null){
            util.Control.setVisible(app,  true  , ["btnSave"]); // 저장          
        }
        
        // 상태확인용 메세지 (TEST후 삭제)
//        if (sEsbStatus == "S" || sEsbStatus == "Y"){
//            util.Msg.alert(app, "복지부 연계중으로 서비스의뢰접수 수정이 불가합니다.", null, function(){
//            }, "연계상태");
//        }else if (sEsbStatus == "N"){
//            util.Msg.alert(app, "복지부 연계전으로 서비스의뢰접수 수정이 가능합니다.", null, function(){
//                util.Control.setFocus(app, "cmb_RQST_PRSLT_DTL_CD");                      
//            }, "연계상태");
//        }else if (sEsbStatus == "" || sEsbStatus == null){
//            util.Msg.alert(app, "복지부 서비스의뢰접수 연계 등록이 가능합니다.", null, function(){
//                util.Control.setFocus(app, "cmb_RQST_PRSLT_DTL_CD");                      
//            }, "연계상태");
//        }
        
    } else {
        
        if (psType == "CREATE") {
            msCrudType = "CREATE";
            util.Control.setVisible(app, true , ["btnSave", "btnList", "btnClose"]); // 저장, 목록, 닫기
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]); // 수정, 삭제, 취소
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
        // 연계상태
        if (sEsbStatus == "S" || sEsbStatus == "Y"){
            util.Control.setReadOnly(app, true  , ["grpRqstResult1"]);
            util.Control.setVisible(app,  false , ["btnSave", "btnUpdate", "btnRestore"]); // 저장, 수정, 취소
        }else if (sEsbStatus == "N"){
            util.Control.setReadOnly(app, false , ["grpRqstResult1"]);
            util.Control.setVisible(app,  false  , ["btnUpdate"]); // 수정          
            util.Control.setVisible(app,  true , ["btnSave", "btnRestore"]); // 저장, 취소
            
            /* 취소사유가 기타인경우*/
            var cmb1 = app.lookup("cmb_PRCS_INST_SRV_RQST_RJCT_RSN_CD");
            if(cmb1.value == "99"){
                util.Control.setEnable(app, true, "ipb_PRCS_INST_SRV_RJCT_RSN_CN");
            }             
        }else if (sEsbStatus == "" || sEsbStatus == null){
            util.Control.setVisible(app,  true  , ["btnSave"]); // 저장          
        }            
            } 
        }
        
        util.Control.redraw(app, "grpData");
}

/**
 * 문제상태및 원인분류 comboOpen
 * @param {any} proSttsL
 * @param {any} proSttsM
 * @param {any} proSttsS
 * @param {any} proCasL
 * @param {any} proCasS
 * @param {any} proEtc
 */
function openProbmCbmBox(proSttsL, proSttsM, proSttsS, proCasL, proCasS, proEtc){
//    console.log("==========[" + "문제상태및원인" + "]=========");
    if(! ValueUtil.isNull(proSttsL)){
        util.Control.setEnable(app, true, "cmb_PROBM_STTS_LCLAS_SE_CD");
    }
    if(! ValueUtil.isNull(proSttsM)){
        util.Control.setEnable(app, true, "cmb_PROBM_STTS_MLSFC_SE_CD");
    }
    if(! ValueUtil.isNull(proSttsS)){
        util.Control.setEnable(app, true, "cmb_PROBM_STTS_SCLAS_SE_CD");
        
    }
    if(! ValueUtil.isNull(proCasL)){
        util.Control.setEnable(app, true, "cmb_PROBM_CAS_LCLAS_SE_CD");
    }
    if(! ValueUtil.isNull(proCasS)){
        util.Control.setEnable(app, true, "cmb_PROBM_CAS_SCLAS_SE_CD");
    }
    if(! ValueUtil.isNull(proCasS)){
        util.Control.setEnable(app, true, "ipb_PROBM_CAS_ETC_CN");
    }
    
    app.lookup("grpProbm").redraw();
}

/**
 * 문제상태및원인분류코드 상위분류 선택시 하위 분류가 없는경우 비활성화 처리 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
    PROBM_STTS_LCLAS_SE_CD 문제상태대분류
    PROBM_STTS_MLSFC_SE_CD 문제상태중분류
    PROBM_STTS_SCLAS_SE_CD 문제상태소분류
    PROBM_CAS_LCLAS_SE_CD  문제원인대분류
    PROBM_CAS_SCLAS_SE_CD  문제원인소분류
 */
function selectProbmSection(vsNewVal, CodeId) {
    
    // param Null 일경우 return false
    if (ValueUtil.isNull(vsNewVal)) return false;
    if (ValueUtil.isNull(CodeId))   return false;
    
    // 상위코드 선택여부 체크
    //comboSelectUpCmmnsCheck(CodeId);
    
    // 문제상태대분류, 문제원인대/소분류 기타(입력 선택시)
    comboEtcValueCheck(CodeId);
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmLv5 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    
    // 문제상태대분류
    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv2.putValue("");
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 문제상태중분류
    } else if (CodeId == "PROBM_STTS_MLSFC_SE_CD") {
        // 중분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
       
          /* 2023-01-18 필터링주석 원인의 경우는 학업중단, 가출인 경우에만 원인 선택*/       
//        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
//        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        
        // 중분류 변경시 하위 콤보 초기화
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 문제상태소분류
    } else if (CodeId == "PROBM_STTS_SCLAS_SE_CD") {
        // 소분류 선택에 따른 하위 콤보 값 필터링
//        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
//        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 소분류 변경시 하위 콤보 초기화
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 문제원인대분류
    } else if (CodeId == "PROBM_CAS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv5.putValue("");
    }
    
    // 하위분류 콤보박스 rowCount 개수 확인
    var rowCnt = [vcCmbProbmLv2.getItemCount(), vcCmbProbmLv3.getItemCount(), vcCmbProbmLv4.getItemCount(), vcCmbProbmLv5.getItemCount()];
    rowCnt.forEach(function(rowCnt, idx) {
//        console.log("rowCnt[" + idx + "]= " + rowCnt + "");
        
        // 하위분류가 유무 여부 체크
        if (rowCnt  >= 1) {
            /* 하위분류 있음 */
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, true, "cmb_PROBM_STTS_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, true, "cmb_PROBM_STTS_SCLAS_SE_CD");
                    break;
                case 2:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    break;
                case 3:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_SCLAS_SE_CD");
                    break;
            }
        } else {
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_SCLAS_SE_CD");
                    break;
                case 2:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    break;
                case 3:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_SCLAS_SE_CD");
                    break;
            }
        }
    });
}

/**
 * 하위분류 미선택 후 호출화면으로 돌아가기 위해 선택 누를시 미선택 하위분류 체크 Alert
 */
function comboSelectCheck(){
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv1 = app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD");
    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmLv5 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    // 문제원인 기타내용 인풋박스
    var vcInputEtc    = app.lookup("ipb_PROBM_CAS_ETC_CN");
    var vcGrdFomLot   = app.lookup("grpRqstResult1").getLayout();      
    var bolInputEtc   = vcGrdFomLot.isRowVisible(6);        // 문제원인기타 입력 input 가시성 여부 
    var vcEctVal      = app.lookup("dsCAB110Save").getValue(0, "PROBM_CAS_ETC_CN");
    
    if (vcCmbProbmLv1.enabled == true && vcCmbProbmLv1.value == "" || vcCmbProbmLv1.value == null) {
        util.Msg.alert(app, "문제상태대분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmb_PROBM_STTS_MLSFC_SE_CD");
        }, "문제상대중분류구분");
    } else if (vcCmbProbmLv2.enabled == true && vcCmbProbmLv2.value == "" || vcCmbProbmLv2.value == null) {
        util.Msg.alert(app, "문제상태중분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmb_PROBM_STTS_MLSFC_SE_CD");
        }, "문제상태중분류구분");
    } else if(vcCmbProbmLv3.enabled == true && vcCmbProbmLv3.value == "" || vcCmbProbmLv4.value == null) {
        util.Msg.alert(app, "문제상태소분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_STTS_SCLAS_SE_CD");
        }, "문제상태소분류구분");
    } else if(vcCmbProbmLv4.enabled == true  && vcCmbProbmLv4.value == "" || vcCmbProbmLv4.value == null) {
        util.Msg.alert(app, "문제원인대분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_CAS_LCLAS_SE_CD");
        }, "문제원인대분류구분");
    } else if(vcCmbProbmLv5.enabled == true  && vcCmbProbmLv5.value == "" || vcCmbProbmLv5.value == null) {
        util.Msg.alert(app, "문제원인소분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_CAS_SCLAS_SE_CD");
        }, "문제원인소분류구분");
    } else if ( bolInputEtc ){
     if (vcEctVal == "" || vcEctVal == null){
        util.Msg.alert(app, "문제원인 기타내용을 입력 바랍니다.", null, function() {
            util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
        }, "문제원인기타");  
       }else{
           return true;
       }
    }else {
        return true;
    }
}

function comboEtcValueCheck(CodeId) {
    
    if (ValueUtil.isNull(CodeId)) return false;
    
    var vcGrdProbmFormLot  = app.lookup("grpRqstResult1").getLayout(); // 프리폼 레이아웃
    var dsCAB110Save       = app.lookup("dsCAB110Save");              // dataSet
    
    var vcCmbLv1Val = dsCAB110Save.getValue(0, "PROBM_STTS_LCLAS_SE_CD");
    var vcCmbLv2Val = dsCAB110Save.getValue(0, "PROBM_STTS_MLSFC_SE_CD");
    var vcCmbLv3Val = dsCAB110Save.getValue(0, "PROBM_STTS_SCLAS_SE_CD");
    var vcCmbLv4Val = dsCAB110Save.getValue(0, "PROBM_CAS_LCLAS_SE_CD");
    var vcCmbLv5Val = dsCAB110Save.getValue(0, "PROBM_CAS_SCLAS_SE_CD");
    
    var dsProbmSttsLclasSeCd = app.lookup("dsPROBM_STTS_LCLAS_SE_CD");
    var dsProbmSttsMlsfcSeCd = app.lookup("dsPROBM_STTS_MLSFC_SE_CD");
    var dsProbmSttsSclasSeCd = app.lookup("dsPROBM_STTS_SCLAS_SE_CD");
    var dsProbmCasLclasSeCd  = app.lookup("dsPROBM_CAS_LCLAS_SE_CD");
    var dsProbmCasSclasSdCd  = app.lookup("dsPROBM_CAS_SCLAS_SE_CD");
    
//    console.log("코드아이디=[" + CodeId + "]");
    switch (CodeId) {
        case "PROBM_STTS_LCLAS_SE_CD": // 문제상태대분류
            var arrCmbLv1Val    = [];
            var arrCmbLv1EtcVal = [];
            
            dsProbmSttsLclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsLclasSeCd, idx) {
                var valueNm = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE;
                if (valueNm == "기타") {
                    arrCmbLv1EtcVal.push(value);
                } else {
                    arrCmbLv1Val.push(value);
                }
            });
            for (var i = 0; i < arrCmbLv1Val.length; i++) {
                if (arrCmbLv1EtcVal[i] == vcCmbLv1Val) {
                    vcGrdProbmFormLot.setRowVisible(6, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv1Val[i] == vcCmbLv1Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(6, false);
                }
            }            
            break;

        case "PROBM_STTS_MLSFC_SE_CD": // 문제상태중분류
            var arrCmbLv2Val    = [];
            var arrCmbLv2EtcVal = [];
            
            dsProbmSttsMlsfcSeCd.getRowDataRanged().forEach(function(dsProbmSttsMlsfcSeCd, idx) {
                var valueNm = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE;
                
                // 기타 다건일 경우
                if (valueNm == "기타") {
                    arrCmbLv2EtcVal.push(value);
                } else {
                    arrCmbLv2Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv2Val.length; i++) {
                if (arrCmbLv2EtcVal[i] == vcCmbLv2Val) {
                    vcGrdProbmFormLot.setRowVisible(6, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv2Val[i] == vcCmbLv2Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(6, false);
                }
            }
            break;

        case "PROBM_STTS_SCLAS_SE_CD": // 문제상태소분류
            var arrCmbLv3Val    = [];
            var arrCmbLv3EtcVal = [];
            
            dsProbmSttsSclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsSclasSeCd, idx) {
                
                var valueNm = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv3EtcVal.push(value);
                } else {
                    arrCmbLv3Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv3Val.length; i++) {
                if (arrCmbLv3EtcVal[i] == vcCmbLv3Val) {
                    vcGrdProbmFormLot.setRowVisible(6, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv3Val[i] == vcCmbLv3Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(6, false);
                }
            }
            break;

        case "PROBM_CAS_LCLAS_SE_CD": // 문제원인대분류
            var arrCmbLv4Val    = [];
            var arrCmbLv4EtcVal = [];
            
            dsProbmCasLclasSeCd.getRowDataRanged().forEach(function(dsProbmCasLclasSeCd, idx) {
                
                var valueNm = dsProbmCasLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmCasLclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv4EtcVal.push(value);
                } else {
                    arrCmbLv4Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv4Val.length; i++) {
                if (arrCmbLv4EtcVal[i] == vcCmbLv4Val) {
                    vcGrdProbmFormLot.setRowVisible(6, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv4Val[i] == vcCmbLv4Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(6, false);
                }
            }
            break;

        case "PROBM_CAS_SCLAS_SE_CD": // 문제원인소분류
            var arrCmbLv5Val    = [];
            var arrCmbLv5EtcVal = [];

            dsProbmCasSclasSdCd.getRowDataRanged().forEach(function(dsProbmCasSclasSdCd, idx) {

                var valueNm = dsProbmCasSclasSdCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmCasSclasSdCd.CMMNS_CD_VALUE;

                if (valueNm == "기타") {
                    arrCmbLv5EtcVal.push(value);
                } else {
                    arrCmbLv5Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv5Val.length; i++) {
                if (arrCmbLv5EtcVal[i] == vcCmbLv5Val) {
                    vcGrdProbmFormLot.setRowVisible(6, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv5Val[i] == vcCmbLv5Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(6, false);
                }
            }
            break;
            
        default : 
            break;
    }
}

/**
 * 서비스의뢰접수 주민번호 값 여부에 따라 서비스접수 결과 저장시 성별 선택여부를 위하여 값 여부를 확인함
 * <필수체크요망>
 * @param {String} rrnoVal
 */
function rrnoValChk(rrnoVal){

    /* 서비스의뢰접수 주민번호 여부(주민번호는 필수가 아님)*/
    // 대상자주민번호가 필수가 아니기 때문에 주민번호가 들어오지 않을 경우 서비스의뢰접수결과 저장시 성별을 선택해야하기위해 각각 readOnly 설정
    // 주민번호가 들어올경우는 주민번호 7번째 자리로 남,여 성별 구분하여 설정         
    if (! ValueUtil.isNull(rrnoVal) || rrnoVal != "") {
        sRrnoValYn = "Y";
    }else if(ValueUtil.isNull(rrnoVal) || rrnoVal == ""){
        sRrnoValYn = "N";
    }
    return  sRrnoValYn;   
}

/** 주민번호에서 성별을 확인하여 성별코드 return (공통코드[남자 : M , 여자 : F])
 * 주민번호 7번째 자리 정리해드립니다.
    1 : 1900~1999년도 태어남 남자, 내국인
    2 : 1900~1999년도 태어남 여자, 내국인
    3 : 2000년대출생자 남자, 내국인
    4 : 2000년대출생자 여자, 내국인
    5 : 1900~1999년도 태어남 남자, 외국인
    6 : 1900~1999년도 태어남 여자, 외국인
    7 : 2000년대출생자 남자, 외국인
    8 : 2000년대출생자 여자, 외국인
 * @param {String} rrnoVal
 */
function rrnoSxdcChk(rrnoVal){

    if ( ValueUtil.isNull(rrnoVal) ) return false;
    var vcSxdcCd = "";
    
    // 주민번호 7번째 자리 
    var iSxdcNum = Number(rrnoVal.charAt(6));
    switch(iSxdcNum){
        case 1 : case 3 : case 5 : case 7 :
            vcSxdcCd = "M";
            break;
        case 2 : case 4 : case 6 : case 8 : 
            vcSxdcCd = "F";
            break;   
    }
    return vcSxdcCd;
}

/** 주민번호에서 생년월일을 확인하여 생년월일 8자리 return
 * @param {String} rrnoVal
 */
function rrnoBrdtChk(rrnoVal){

    if ( ValueUtil.isNull(rrnoVal) ) return false;
    var trprBrdt = "";
    var year     =  0;
    
    var iRrnoBrdtNum = rrnoVal.substring(0, 6);        // 생년월일 6자리
    var iSxdcNum     = Number(rrnoVal.charAt(6));              // 성별구분
    
    switch(iSxdcNum){
         // 1900년 ~ 1999년
        case 1 : case 2 : case 5 : case 6 :
            year = 19;
            break;
        // 2000년대    
        case 3 : case 4 : case 7 : case 8 : 
            year = 20;
            break;
    }
    trprBrdt = year + iRrnoBrdtNum.toString();

    return trprBrdt;
}

/**
 * 의뢰처리구분 값에 따라 동적 화면 구성처리
 * @param {String} psSeltVal 서비스 유형 콤보 value 
 */
function selectSrvRqstPrcsDcd(psSeltVal) {

    if (ValueUtil.isNull(psSeltVal)) return false;
    
//    console.log("의뢰처리구분코드=[" +  psSeltVal + "]");
//    var vcGrpDefFormLot = app.lookup("grpRqstResult1").getLayout();
    
    /* rowVisible 초기화*/
//        moPgmVisibleRowIdx.def.forEach(function(idx) {
//            vcGrpDefFormLot.setRowVisible(idx, false);
//        });    
    
    
    /* 의뢰처리구분에 따라 RowVisible 처리*/
//    moPgmVisibleRowIdx[psSeltVal].forEach(function(each, idx){
//        
//        if(psSeltVal == '001'){
//        	vcGrpDefFormLot.setRowVisible(7, false);
//        	vcGrpDefFormLot.setRowVisible(idx, true);
//        }else if(psSeltVal == '002'){
//        	vcGrpDefFormLot.setRowVisible(7, true);
//        	vcGrpDefFormLot.setRowVisible(idx, false);
//        }
//    });

    var vcGrdFomLot  = app.lookup("grpRqstResult1").getLayout();
    
    // 2. 서비스의뢰처리구분코드(화면 : 의뢰처리구분) SRV_RQST_PRCS_DCD , 서비스의뢰 신청건에 대한 처리구분을 위한 코드
    // 결정 : 001
    if (psSeltVal == "001"){
        
        app.lookup("cmb_RQST_PRSLT_DTL_CD").readOnly = false;        

        vcGrdFomLot.setRowVisible(2, true);
        vcGrdFomLot.setRowVisible(3, true);
        vcGrdFomLot.setRowVisible(4, true);
        vcGrdFomLot.setRowVisible(5, true);
//        vcGrdFomLot.setRowVisible(6, true);
        
        vcGrdFomLot.setRowVisible(7, false);
        app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RQST_RJCT_RSN_CD", "");    // 결정취소사유코드
        app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RJCT_RSN_CN"     , "");    // 결정취소사유기타내용
            
        /* 저장 
            1.의뢰처리구분 = “결정“
            - 대상자정보 생성
            - 사례기본 생성
            - 의뢰접수 연계상태를 “Y’로 update
            - 의뢰접수결과 생성(연계상태=“N”)
        */
        
    // 반려 : 002
    }else if(psSeltVal == "002"){
        
        app.lookup("cmb_RQST_PRSLT_DTL_CD").readOnly = true;
        
        vcGrdFomLot.setRowVisible(7, true);
        
        vcGrdFomLot.setRowVisible(2, false);
        vcGrdFomLot.setRowVisible(3, false);
        vcGrdFomLot.setRowVisible(4, false);
        vcGrdFomLot.setRowVisible(5, false);
        vcGrdFomLot.setRowVisible(6, false);
        app.lookup("dsCAB110Save").setValue(0, "RESRCE_NO"             , "");            // 자원번호
        app.lookup("dsCAB110Save").setValue(0, "SRVC_EXCN_BIZ_NO"      , "");            // 서비스실행사업번호
        app.lookup("dsCAB110Save").setValue(0, "RSFR_INST_NO"          , "");            // 자원제공주체번호
        app.lookup("dsCAB110Save").setValue(0, "PIC_NO"                , "");            // 자원관리담당자번호
        app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_BGNG_YMD", "");            // 제공기간시작일자
        app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_END_YMD" , "");            // 제공기간종료일자
        app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_CYC_NM"       , null);            // 서비스제공주기명
        app.lookup("cmb_RSFR_CYCL_SE_CD").value = null;
        app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_TMCNT"        , null);            // 서비스제공횟수
        app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_PRSLT_CN", "");            // 의뢰업무처리내용
        
        util.Control.reset(app, ["cmb_PROBM_STTS_LCLAS_SE_CD", "cmb_PROBM_STTS_MLSFC_SE_CD", "cmb_PROBM_STTS_SCLAS_SE_CD", "cmb_PROBM_CAS_LCLAS_SE_CD","cmb_PROBM_CAS_SCLAS_SE_CD", "cmb_YNGBGS_STTS_LCLAS_SE_CD"])
        
        /* 반려 
            2.의뢰처리구분 = “반려“
            - 의뢰접수 연계상태를 “Y’로 update
            - 의뢰접수결과 생성(연계상태=“N”)
        */
        // comboBox dataSetValue reset
        app.lookup("dsCAB110Save").setValue(0, "PROBM_STTS_LCLAS_SE_CD", "");        
        app.lookup("dsCAB110Save").setValue(0, "PROBM_STTS_MLSFC_SE_CD", "");        
        app.lookup("dsCAB110Save").setValue(0, "PROBM_STTS_SCLAS_SE_CD", "");        
        app.lookup("dsCAB110Save").setValue(0, "PROBM_CAS_LCLAS_SE_CD" , "");        
        app.lookup("dsCAB110Save").setValue(0, "PROBM_CAS_SCLAS_SE_CD" , "");
        app.lookup("dsCAB110Save").setValue(0, "PROBM_CAS_ETC_CN"      , "");
        app.lookup("dsCAB110Save").setValue(0, "YNGBGS_STTS_LCLAS_SE_CD"     , "");
        // comboBox enabled 
        app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD").enabled = true;
        app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD").enabled = false;
        app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD").enabled = false;
        app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD").enabled  = false;
        app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD").enabled  = false;        
        
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    
    if (e.property == "type") {
        if (e.newValue == "READ") {
            
        } else if (e.newValue == "CREATE") {
            fn_setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
       
        // rowData PK로 서비스의뢰 접수정보 조회
        app.lookup("dmSearch").build(e.newValue);
        // 서비스상담의뢰ID : SRV_CNSRQ_ID 상세조회
        doList();
        // 화면 열릴시 포커스 설정
//        util.Control.setFocus(app, "cmb_RQST_PRSLT_DTL_CD");        
    }    
    
//    console.log(sWrdTelNo);
//    console.log(sMblNo);
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    /* 2022-12-19 공통코드 삭제 or 미지원 저장 불가*/
    var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
    for (var idx = 0; idx < vcCmbList.length; idx++){
        
        var vcCmbId    = vcCmbList[idx].id;
        var vcCmbCtrol = app.lookup(vcCmbId);
        
        var cmbFbl  = vcCmbCtrol.fieldLabel;
        var cmbText = vcCmbCtrol.text;
        
         if(cmbText.indexOf("삭제") > 0 || cmbText.indexOf("미지원") > 0){
             var psTitle = "미지원 코드";
             var psMsgId = cmbFbl + "(" + cmbText + " " + "지원하지 않는 코드입니다." + ")";
             
             util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
             return false;
         }                   
    }     
    
    // 주민번호값이 없는경우 성별 선택 필수 (대상자명, 생년월일, 성별)
    if (sRrnoValYn == "N"){
        if (! util.validate(app, "cmb_TRPR_RRNO_SEX_CD")) return false;
    }
    var sxdcCd = app.lookup("dsCAB100").getValue(0, "TRPR_RRNO_SEX_CD");
    app.lookup("dsCAB110Save").setValue(0, "TRPR_RRNO_SEX_CD", sxdcCd);
    
    // 의뢰처리결과상세 cmb_RQST_PRSLT_DTL_CD
    if (! util.validate(app, "cmb_RQST_PRSLT_DTL_CD")) return false;
    // 의뢰처리일자 dti_RQST_PRCS_YMD
    if (! util.validate(app, "dti_RQST_PRCS_YMD")) return false;
    // 의뢰처리구분 SRV_RQST_PRCS_DCD (결정 : 001, 반려 : 002 )
//    if (! util.validate(app, "rdb_SRV_RQST_PRCS_DCD")) return false;
    /* 의뢰처리담당자명, 기관명*/
    if (! util.validate(app, "sipb_RQST_PRCS_INST_PRCR_FLNM")) return false;
    if (! util.validate(app, "ipb_RQST_PRCS_SRV_INST_NM")) return false;
    
    // 의뢰처리결과상세코드 RQST_PRSLT_DTL_CD 
    var vcRqstPrsltDtlCd = app.lookup("dsCAB110Save").getValue(0, "RQST_PRSLT_DTL_CD"); 
    if (vcRqstPrsltDtlCd == "60081" || vcRqstPrsltDtlCd == "60082"){
        
        // 처리원천기관자원제공서비스ID PRCS_SRC_INST_RSC_PRVSV_ID
        // 서비스제공자원명 PRCS_RSC_PRVSV_NM
        if (! util.validate(app, "sipb_PRCS_RSC_PRVSV_NM")) return false;
        
        // 서비스제공자원 테이블 INSERT 시 제공기간 NOTNULL , 제공시간은 NULL 허용
        var sPrcsInstSrvBgngYmd  = app.lookup("dsCAB110Save").getValue(0, "PRCS_INST_SRV_BGNG_YMD");
        var sPrcsInstSrvEndYmd   = app.lookup("dsCAB110Save").getValue(0, "PRCS_INST_SRV_END_YMD");
        
        if (sPrcsInstSrvBgngYmd == "" || sPrcsInstSrvEndYmd == "" ){
                util.Msg.alert(app, "제공기간을 입력해주시기 바랍니다.", null, function(){
                    
                }, "제공기간");
                return false;
            
        }
        // 제공주기, 제공횟수
        if (! util.validate(app, "cmb_RSFR_CYCL_SE_CD")) return false;            
        if (! util.validate(app, "nbe_RSFR_CYCL_SE_CD")) return false;    
                
        // 문제상태및 원인 분류코드 입력 체크 ( 문제상태원인 SEB130 )
        if ( ! comboSelectCheck() ) return false;
        // 청소년상태구분코드 YNGBGS_STTS_LCLAS_SE_CD ( 사례기본 SEB100 )
        if (! util.validate(app, "cmb_YNGBGS_STTS_LCLAS_SE_CD")) return false;
        
        util.Control.redraw(app, "grpRqstResult1");
    }
    
    /* (서비스반려 : 60083 )*/
    var vcPrcsInstSrvRqstRjctRsnCd = app.lookup("dsCAB110Save").getValue(0, "PRCS_INST_SRV_RQST_RJCT_RSN_CD");
    if (vcRqstPrsltDtlCd == "60083"){
        // 결정취소사유
        if (! util.validate(app, "cmb_PRCS_INST_SRV_RQST_RJCT_RSN_CD")) return false;
        
        if(msCrudType == 'UPDATE'){
            
            var cmb2 = app.lookup("cmb_RQST_PRSLT_DTL_CD");
            var cmb1 = app.lookup("cmb_PRCS_INST_SRV_RQST_RJCT_RSN_CD");
                        
            if(cmb1.value != '99'){
                var cmbIdx  = cmb1.getSelectedIndices();
                var cmbItem = cmb1.getItem(cmbIdx);    
                app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RQST_RJCT_RSN_NM", ("복지부연계대상자=[") + cmbItem.label + "]"); // 처리기관서비스의뢰반려사유코드명                    
//                app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_CN", ("복지부연계대상자=[") + cmbItem.label + "]");
            }else if(cmb1.value == '99'){
                if (! util.validate(app, "ipb_PRCS_INST_SRV_RJCT_RSN_CN")) return false;
                
                var ipt1 = app.lookup("ipb_PRCS_INST_SRV_RJCT_RSN_CN");
                app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RQST_RJCT_RSN_NM", ("복지부연계대상자=[") + ipt1.value + "]"); // 처리기관서비스의뢰반려사유코드명                    
//                app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_CN", ("복지부연계대상자=[") + ipt1.value + "]");
            }
        }else{
            // 처리기관서비스의뢰반려사유코드 PRCS_INST_SRV_RQST_RJCT_RSN_CD ( 기타 : 99)
            if (vcPrcsInstSrvRqstRjctRsnCd == "99"){
                if (! util.validate(app, "ipb_PRCS_INST_SRV_RJCT_RSN_CN")) return false;
    
                // 처리기관서비스의뢰반려사유명 PRCS_INST_SRV_RQST_RJCT_RSN_NM
                // 기타일경우 대상자업데이트시 기타사유로 연계추가값 update , 기타가 아닐시는 라벨명으로 update
                var sRsnCn  = app.lookup("dsCAB110Save").getValue(0, "PRCS_INST_SRV_RJCT_RSN_CN");  // 처리기관서비스반려사유내용
                app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RQST_RJCT_RSN_NM", ("복지부연계대상자=[" + sRsnCn + "]"));   // 처리기관서비스의뢰반려사유코드명    
            }            
        }    
    }
    
    /* 의뢰업무처리내용*/
    var sPrcsInstSrvPrsltCn = app.lookup("dsCAB110Save").getValue(0, "PRCS_INST_SRV_PRSLT_CN");
    if(sPrcsInstSrvPrsltCn != '' && sPrcsInstSrvPrsltCn != null){
        app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_CN", sPrcsInstSrvPrsltCn);
    }
    
    if(msCrudType == 'UPDATE'){
        
        var enfsnNoChk  = app.lookup("dsCAB110Save").getValue(0, "PRCS_RQST_PIC_ENFSN_NO");
        var unitTaskChk = app.lookup("dsCAB110Save").getValue(0, "UNT_TASKWK_SE_CD");
        var instIdChk   = app.lookup("dsCAB110Save").getValue(0, "RQST_PRCS_SRV_INST_ID");
        var instNmChk   = app.lookup("dsCAB110Save").getValue(0, "RQST_PRCS_SRV_INST_NM");
    
        if(enfsnNoChk == '' || enfsnNoChk == null){
            app.lookup("dsCAB110Save").setValue(0, "PRCS_RQST_PIC_ENFSN_NO"    , enfsnNo);  
        }
        if(unitTaskChk == '' || unitTaskChk == null){
            app.lookup("dsCAB110Save").setValue(0, "UNT_TASKWK_SE_CD"          , untTaskwk);      
        }
        if(instIdChk == '' || instIdChk == null){
            app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_ID"     , instNo);      
        }
        if(instNmChk == '' || instNmChk == null){
            app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_NM"     , instNm);      
        }
    }
    
    var telno1 = app.lookup("dsCAB110Save").getValue(0, "RQST_PRCS_INST_PRCR_TELNO");
    var mpno2  = app.lookup("dsCAB110Save").getValue(0, "RQST_INST_PIC_MPNO");
    if(telno1 == ""){
        app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_INST_PRCR_TELNO", mpno2);
    }
    
    util.Msg.confirm(app, "서비스의뢰접수결과 등록 하시겠습니까?", null, function(){
        // CRM-M001
        doSave();
    }, function(){
        
    }, "서비스의뢰접수결과"); 
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
//    fn_setDtlCrud("READ");
      doList();     
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb_SRV_RQST_PRCS_DCDSelectionChange(e){
    var rdb_SRV_RQST_PRCS_DCD = e.control;

    var vcGrdFomLot  = app.lookup("grpRqstResult1").getLayout();
    var rdbVal       = e.control.value;
    
    selectSrvRqstPrcsDcd(rdbVal);
    
    // 1. 서비스의뢰연계구분코드 SRV_RQST_LINK_DCD ( 기관의뢰신청 : 002 ) , 서비스의뢰 연계를 구분하는코드
    app.lookup("dsCAB110Save").setValue(0, "SRV_RQST_LINK_DCD", "002");
    
    // 2. 서비스의뢰처리구분코드 SRV_RQST_PRCS_DCD
    app.lookup("dsCAB110Save").setValue(0, "SRV_RQST_PRCS_DCD", rdbVal);
    
    // 3. 서비스상담의뢰ID SRV_CNSRQ_ID ( 복지부 서비스접수 인터페이스 PK ) , 지자체에서 요청한 서비스의뢰신청ID
    app.lookup("dsCAB110Save").setValue(0, "SRV_CNSRQ_ID", app.lookup("dsCAB100").getValue(0, "SRV_CNSRQ_ID"));
    
    // 51. 연계시퀸스 ESB_SEQ
    app.lookup("dsCAB110Save").setValue(0, "ESB_SEQ"  , app.lookup("dsCAB100").getValue(0, "ESB_SEQ"));
    
    // 4. 서비스의뢰처리ID  SRV_RQST_PRCS_ID ( 청소년안전망시스템에서 처리한 처리ID ) PK  ( 15자리 ) 지자체에서 요청한 서비스의뢰신청ID
//    app.lookup("dsCAB110Save").setValue(0, "SRV_RQST_PRCS_ID", "12345678912345");
    /* 2023-03-02 채번으로 변경 service 채번구분코드 SC*/
    
    // 7. 의뢰기관유형상세코드  RQST_INST_TYP_DTL_CD , 의뢰를 처리한 기관의 유형을 표시하는 코드
    app.lookup("dsCAB110Save").setValue(0, "RQST_INST_TYP_DTL_CD", "K001");
    
    // 8. 의뢰기관유형상세명  RQST_INST_TYP_DTL_CD , 의뢰를 처리한 기관의 유형을 표시하는 코드
    app.lookup("dsCAB110Save").setValue(0, "RQST_INST_TYP_DTL_NM", "청소년안전망시스템");
    
    // 14. 의뢰처리결과 RQST_PRSLT_DTL_CD  기본셋팅 연계전
    var dsRqstPrsltDtlCd = app.lookup("dsRQST_PRSLT_DTL_CD");
    var condition = '';
    dsRqstPrsltDtlCd.clearFilter();
    if(rdbVal == '001'){
        
//        app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_CD", "60081");   /* 서비스신청 (대상자에게 특정 서비스를 신청하였을 경우)*/
//        app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_CD", "60082");   /* 서비스진행중 (대상자에게 서비스 제공을 시작하였을 경우)*/
//        app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_CD", "60084");   /* 서비스완료 (대상자에게 서비스 제공이 완료되었을 경우)*/

        var cmb = app.lookup("cmb_RQST_PRSLT_DTL_CD");
        var cmbVal = cmb.value;
        var cmbIdx = cmb.getSelectedIndices();
        var cmbItem = cmb.getItem(cmbIdx);

        app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_CD", null);   /* 서비스신청 (대상자에게 특정 서비스를 신청하였을 경우)*/
        app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_NM", null);        

     // 35. 처리원천기관자원제공서비스ID PRCS_SRC_INST_RSC_PRVSV_ID
        util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_SRC_INST_RSC_PRVSV_ID" , app.lookup("dsCAB100").getValue(0, "RQST_SRC_INST_RSC_PRVSV_ID"));   // 자원제공번호
     // 36. 처리자원제공서비스명 (화면 : 서비스제공자원명) PRCS_RSC_PRVSV_NM
        util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_RSC_PRVSV_NM"          , app.lookup("dsCAB100").getValue(0, "RQST_RSC_PRVSV_NM"));   // 서비스제공 자원명 
        
        condition = 'value != 60083 && value != 60084';
        dsRqstPrsltDtlCd.setFilter(condition);
    }else if(rdbVal == '002'){
        app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_CD", "60083");   /* 서비스반려 (대상자에게 서비스 제공을 중단하였을 경우)*/
        app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_NM", "서비스반려");        
        
        condition = 'value == 60083';
        dsRqstPrsltDtlCd.setFilter(condition);
    }
    
    // 의뢰접수결과 생성 (연계상태 : 'N') setting
    app.lookup("dsCAB110Save").setValue(0, "ESB_STATUS", "N");    
    
    // 컨트롤 새고로침
    app.lookup("grpRqstResult1").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_PRCS_RSC_PRVSV_NMClick(e){
    var sipb_PRCS_RSC_PRVSV_NM = e.control;
    
        var voInitValue = {"SRVC_YR" : vsCurrentYear};
        
        //자원조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcResrcePop", "자원제공서비스분류 검색", 1500, 650, function(e){

            //콜백함수
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                
              /*  
             - 의뢰처리서비스기관ID의 값은 원천자원주체ID를 넣으라 되어있는데 의뢰 접수처리한 기관의 ID가 맞는지 
               답변 : 청소년 안전망에서 관리하는 자원제공주체번호를 넘겨주시면 될것으로 판단 됩니다. 말씀하시는 기관ID와 2번에 작성되어있는 자원제공주체번호가 동일하다면 맞습니다.
              */
              
             // 35. 처리원천기관자원제공서비스ID PRCS_SRC_INST_RSC_PRVSV_ID
                util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_SRC_INST_RSC_PRVSV_ID" , voReturnVal["RESRCE_NO"]);   // 자원제공번호
             // 36. 처리자원제공서비스명 (화면 : 서비스제공자원명) PRCS_RSC_PRVSV_NM
                util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_RSC_PRVSV_NM"          , voReturnVal["PVSN_RESRCE_NM"]);   // 서비스제공 자원명
             // 39. 처리기관서비스시작일자 (화면 : 제공기간) PRCS_INST_SRV_BGNG_YMD
                util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_INST_SRV_BGNG_YMD"     , voReturnVal["PVSN_BGNG_YMD"]);    // 처리기관서비스 시작일자
             // 40. 처리기관서비스종료일자 (화면 : 제공기간) PRCS_INST_SRV_END_YMD
                util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_INST_SRV_END_YMD"      , voReturnVal["PVSN_END_YMD"]);     // 처리기관서비스 종료일자
             
                util.Control.redraw(app, "grpRqstResult1");
            }
        }, voInitValue);    
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_PRCS_RSC_PRVSV_NMClear(e){
    var sipb_PRCS_RSC_PRVSV_NM = e.control;
    
     // 35. 처리원천기관자원제공서비스ID PRCS_SRC_INST_RSC_PRVSV_ID
        util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_SRC_INST_RSC_PRVSV_ID" , "");   // 자원제공번호
     // 36. 처리자원제공서비스명 (화면 : 서비스제공자원명) PRCS_RSC_PRVSV_NM
        util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_RSC_PRVSV_NM"          , "");   // 서비스제공 자원명
     // 39. 처리기관서비스시작일자 (화면 : 제공기간) PRCS_INST_SRV_BGNG_YMD
        util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_INST_SRV_BGNG_YMD"     , "");    // 처리기관서비스 시작일자
     // 40. 처리기관서비스종료일자 (화면 : 제공기간) PRCS_INST_SRV_END_YMD
        util.DataSet.setValue(app, "dsCAB110Save", 0, "PRCS_INST_SRV_END_YMD"      , "");     // 처리기관서비스 종료일자    
        util.Control.redraw(app, "grpRqstResult1");
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_RQST_PRSLT_DTL_CDSelectionChange(e){
    var cmb_RQST_PRSLT_DTL_CD = e.control;
    
    /*  14. 의뢰처리결과상세코드  RQST_PRSLT_DTL_CD 
        15. 의뢰처리결과상세명    RQST_PRSLT_DTL_NM
        60081 : 서비스신청대기
        60082 : 서비스진행중
        60083 : 서비스신청반려
        60084 : 서비스완료                                 */
   
    var newSelect = e.newSelection;
    var newVal = newSelect[0].value;   
    var newLbl = newSelect[0].label   

    app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_CD", newVal);
    app.lookup("dsCAB110Save").setValue(0, "RQST_PRSLT_DTL_NM", newLbl);
    
    var vcGrdFomLot  = app.lookup("grpRqstResult1").getLayout();    
    switch(newVal){
        
        case "60081" : 
        case "60082" : 
            vcGrdFomLot.setRowVisible(2, true);
            vcGrdFomLot.setRowVisible(3, true);
            vcGrdFomLot.setRowVisible(4, true);
            vcGrdFomLot.setRowVisible(5, true);
    //        vcGrdFomLot.setRowVisible(6, true);
            
            vcGrdFomLot.setRowVisible(7, false);
            
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_BGNG_YMD", null);            // 제공기간시작일자
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_END_YMD" , null);            // 제공기간종료일자
            app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_BGNG_YMD"     , null);            // 서비스제공시작일자
            app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_END_YMD"      , null);            // 서비스제공종료일자            
            app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_CN"        , null);          // 의뢰업무처리내용
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_PRSLT_CN", null);          // 처리기관서비스처리결과내용
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RQST_RJCT_RSN_CD", "");    // 결정취소사유코드
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RJCT_RSN_CN"     , "");    // 결정취소사유기타내용
            
            app.lookup("cmnDaterangePicker1").required = true;              
            app.lookup("cmb_RSFR_CYCL_SE_CD").userAttr("required", 'Y');              
            app.lookup("nbe_RSFR_CYCL_SE_CD").userAttr("required", 'Y');   
            app.lookup("cmb_PRCS_INST_SRV_RQST_RJCT_RSN_CD").userAttr("required", 'N');                       
                
            /* 저장 
                1.의뢰처리구분 = “결정“
                - 대상자정보 생성
                - 사례기본 생성
                - 의뢰접수 연계상태를 “Y’로 update
                - 의뢰접수결과 생성(연계상태=“N”)
            */        
            break;
        case "60083" : 
        
            vcGrdFomLot.setRowVisible(7, true);
            
            /* 2023-04-04 복지부=> 서비스반려시 반려내용도 있다면 의뢰처리내용항목에 같이 담아서 보내주시면된다.*/
            vcGrdFomLot.setRowVisible(3, true);
            vcGrdFomLot.setRowVisible(4, true);
            
            vcGrdFomLot.setRowVisible(2, false);
//            vcGrdFomLot.setRowVisible(3, false);
//            vcGrdFomLot.setRowVisible(4, false);
            vcGrdFomLot.setRowVisible(5, false);
            vcGrdFomLot.setRowVisible(6, false);
//            app.lookup("dsCAB110Save").setValue(0, "RESRCE_NO"             , "");            // 자원번호
//            app.lookup("dsCAB110Save").setValue(0, "SRVC_EXCN_BIZ_NO"      , "");            // 서비스실행사업번호
//            app.lookup("dsCAB110Save").setValue(0, "RSFR_INST_NO"          , "");            // 자원제공주체번호
//            app.lookup("dsCAB110Save").setValue(0, "PIC_NO"                , "");            // 자원관리담당자번호
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_BGNG_YMD", null);            // 제공기간시작일자
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_END_YMD" , null);            // 제공기간종료일자
            app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_BGNG_YMD"     , null);            // 서비스제공시작일자
            app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_END_YMD"      , null);            // 서비스제공종료일자
            app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_CYC_NM"       , null);            // 서비스제공주기명
            app.lookup("cmb_RSFR_CYCL_SE_CD").value = null;
            app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_TMCNT"        , null);          // 서비스제공횟수
            app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_CN"        , null);          // 의뢰업무처리내용
            app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_PRSLT_CN", null);          // 처리기관서비스처리결과내용
            
            util.Control.reset(app, ["cmb_PROBM_STTS_LCLAS_SE_CD", "cmb_PROBM_STTS_MLSFC_SE_CD", "cmb_PROBM_STTS_SCLAS_SE_CD", "cmb_PROBM_CAS_LCLAS_SE_CD","cmb_PROBM_CAS_SCLAS_SE_CD", "cmb_YNGBGS_STTS_LCLAS_SE_CD"])
            
            /* 반려 
                2.의뢰처리구분 = “반려“
                - 의뢰접수 연계상태를 “Y’로 update
                - 의뢰접수결과 생성(연계상태=“N”)
            */
            // comboBox dataSetValue reset
            app.lookup("dsCAB110Save").setValue(0, "PROBM_STTS_LCLAS_SE_CD", "");        
            app.lookup("dsCAB110Save").setValue(0, "PROBM_STTS_MLSFC_SE_CD", "");        
            app.lookup("dsCAB110Save").setValue(0, "PROBM_STTS_SCLAS_SE_CD", "");        
            app.lookup("dsCAB110Save").setValue(0, "PROBM_CAS_LCLAS_SE_CD" , "");        
            app.lookup("dsCAB110Save").setValue(0, "PROBM_CAS_SCLAS_SE_CD" , "");
            app.lookup("dsCAB110Save").setValue(0, "PROBM_CAS_ETC_CN"      , "");
            app.lookup("dsCAB110Save").setValue(0, "YNGBGS_STTS_LCLAS_SE_CD"     , "");
            // comboBox enabled 
            app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD").enabled = true;
            app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD").enabled = false;
            app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD").enabled = false;
            app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD").enabled  = false;
            app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD").enabled  = false;
            
            app.lookup("cmnDaterangePicker1").required = false;         
            app.lookup("cmb_RSFR_CYCL_SE_CD").userAttr("required", 'N');              
            app.lookup("nbe_RSFR_CYCL_SE_CD").userAttr("required", 'N');           
            app.lookup("cmb_PRCS_INST_SRV_RQST_RJCT_RSN_CD").userAttr("required", 'Y');           
        
            break;
        default : 
            break;
    }
    
    // 컨트롤 새고로침
    app.lookup("grpRqstResult1").redraw();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_LCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_STTS_LCLAS_SE_CD = e.control;
    var vaNewSelt = e.newSelection;
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_MLSFC_SE_CDSelectionChange(e){
    var cmb_PROBM_STTS_MLSFC_SE_CD = e.control;
    
    var vaNewSelt = e.newSelection;
    
    // 문제상태중분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD");      
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_SCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_STTS_SCLAS_SE_CD = e.control;
    
    var vaNewSelt = e.newSelection;    
    // 문제상태소분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD");      
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_CAS_LCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_CAS_LCLAS_SE_CD = e.control;
    
    // 문제원인대분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_CAS_LCLAS_SE_CD");    
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_CAS_SCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_CAS_SCLAS_SE_CD = e.control;
    
    // 문제원인 소분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_CAS_SCLAS_SE_CD");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PRCS_INST_SRV_RQST_RJCT_RSN_CDSelectionChange(e){
    var cmb_PRCS_INST_SRV_RQST_RJCT_RSN_CD = e.control;
    
    // 결정취소사유코드
    var vaNewSelt = e.newSelection;    
    var vsNewVal  = vaNewSelt[0].value;
    var vsNewLal  = vaNewSelt[0].label;
    
//    console.log(vsNewVal);
//    console.log(vsNewLal);
    // 기타
    if (vsNewVal == "99"){
        util.Control.setEnable(app, true, ["ipb_PRCS_INST_SRV_RJCT_RSN_CN"]);
        util.Control.setFocus(app, "ipb_PRCS_INST_SRV_RJCT_RSN_CN");
        
    }else if (vsNewVal != "99"){
        util.Control.reset(app, "ipb_PRCS_INST_SRV_RJCT_RSN_CN");
        util.Control.setEnable(app, false, ["ipb_PRCS_INST_SRV_RJCT_RSN_CN"]);
        app.lookup("dsCAB110Save").setValue(0, "PRCS_INST_SRV_RQST_RJCT_RSN_NM", ("복지부연계대상자=[") + vsNewLal + "]"); // 처리기관서비스의뢰반려사유코드명
    }

    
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
    if(app.getRootAppInstance().hasAppMethod("getMenuPath")){
            var voMenuInfo = util.Auth.getMenuInfo(app);
        
            var vsCallPage = voMenuInfo.get("URL_ADDR");
            
            vsCallPage = vsCallPage.replace(".clx", "");
            
            var mdiCn = app.getRootAppInstance().lookup("mdiCn");
            var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
            mdiCn.close(vcFindItem);
    }    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_RSFR_CYCL_SE_CDSelectionChange(e){
    var cmb_RSFR_CYCL_SE_CD = e.control;
    
    // 제공주기구분명(인터페이스에 코드컬럼 없음)
    var vaNewSelt = e.newSelection;    
    var vsNewVal  = vaNewSelt[0].value;
//    var vsNewLal  = vaNewSelt[0].label;    
    
    /* 27. 서비스제공주기명 SRV_PVSN_CYC_NM*/
//    app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_CYC_NM", vsNewVal);
    
}

/*
 * 사용자 정의 컨트롤에서 range-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePicker1RangeValueChange(e){
    var cmnDaterangePicker1 = e.control;
    
//    console.log(e.userData["startDate"]);
//    console.log(e.userData["endDate"]);
    app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_BGNG_YMD", e.userData["startDate"]);     /* 서비스제공시작일자*/
    app.lookup("dsCAB110Save").setValue(0, "SRV_PVSN_END_YMD" , e.userData["endDate"]);       /* 서비스제공종료일자*/
}

/*
 * 텍스트 에리어에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onTxa_PRCS_INST_SRV_PRSLT_CNBlur(e){
    var txa_PRCS_INST_SRV_PRSLT_CN = e.control;
    
    var value = txa_PRCS_INST_SRV_PRSLT_CN.value;
    if(value != null || value != 'null' || value != ''){
        app.lookup("dsCAB110Save").setValue(0, "RQST_TSKPRC_CN" , value);       /* 의뢰업무처리내용*/
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RQST_PRCS_INST_PRCR_FLNMClick(e){
    var sipb_RQST_PRCS_INST_PRCR_FLNM = e.control;
    
    var appid = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "의뢰처리담당자명 검색";
    var width = 940;
    var height = 760;
    
    var voInitValue = {
        "LINK_UNT_TASKWK_SE_CD": untTaskwk
    };
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            app.lookup("dsCAB110Save").setValue(0, "PRCS_RQST_PIC_ENFSN_NO", voReturnVal.getValue("MEMBER_NO")); // 담당자번호
            app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_INST_PRCR_FLNM", voReturnVal.getValue("FLNM")); // 담당자명
            app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_ID", voReturnVal.getValue("INST_NO")); // 담당기관번호
            app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_NM", voReturnVal.getValue("INST_NM")); // 담당기관명
            
            app.lookup("dsCAB110Save").setValue(0, "RQST_INST_PIC_MPNO"        , voReturnVal.getValue("MBL_TELNO"));
            app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_INST_PRCR_TELNO" , (voReturnVal.getValue("WRD_TELNO") == "" ? voReturnVal.getValue("MBL_TELNO") : ""));
            app.lookup("dsCAB110Save").setValue(0, "UNT_TASKWK_SE_CD"          , voReturnVal.getValue("UNT_TASKWK_SE_CD"));            
            
            util.Control.redraw(app, "grpData");
        }
    }, voInitValue);    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RQST_PRCS_INST_PRCR_FLNMClear(e){
    var sipb_RQST_PRCS_INST_PRCR_FLNM = e.control;
    
    app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_ID"     , '');                
    app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_SRV_INST_NM"     , '');
    app.lookup("dsCAB110Save").setValue(0, "PRCS_RQST_PIC_ENFSN_NO"    , '');  
    app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_INST_PRCR_FLNM"  , '');  
    app.lookup("dsCAB110Save").setValue(0, "RQST_INST_PIC_MPNO"        , '');
    app.lookup("dsCAB110Save").setValue(0, "RQST_PRCS_INST_PRCR_TELNO" , '');
    app.lookup("dsCAB110Save").setValue(0, "UNT_TASKWK_SE_CD"          , '');    
    
    util.Control.redraw(app, "grpData");    
    
}
