/************************************************
 * @파일명 : drmgs_errinfolist_doc.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 17. 오후 3:35:04
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.Myeong.Hee
 * - 디자인 : lee.sangtek 2022-06-20
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    console.log("오류정보 상세조회 시작 ::::::::::::::::" + voInitValue);
    
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        var selectData = voInitValue.selectData;
        util.DataMap.clear(app, "dmOfcdcErrorInfo");
        var voDsMap = app.lookup("dmOfcdcErrorInfo");
        
        console.log("selectData.length ::::::::::::::::" + selectData.length);
         
        if(selectData.length > 0) {
             
            var data                = selectData[0];
            var lastMdfcnDt         = dateForm(data.REG_DAY);
            var sBrdt               = dateForm(data.BRDT);
            var stdntMblNo          = tellForm(data.STDNT_MBL_TELNO_ENCPT);
            var stdntTellNo         = tellForm(data.STDNT_TELNO);
            var sttyAgtCttpcTelno   = tellForm(data.STTY_AGT_CTTPC_TELNO);
            
            voDsMap.setValue("LAST_MDFCN_DT"            , lastMdfcnDt);                     // 업로드일시
            voDsMap.setValue("INDEX_SN"                 , data.INDEX_SN);                   // 순번
            voDsMap.setValue("STDNT_FLNM_ENCPT"         , data.FLNM);                       // 학생 성명
            voDsMap.setValue("STDNT_BRTH_YMD"           , sBrdt);                           // 학생 생년월일
            //voDsMap.setValue("ULD_RQSTDO_STTS_SE_CD"    , data.ULD_RQSTDO_STTS_SE_CD);      // 학업 중단종류
            voDsMap.setValue("STDNT_MBL_TELNO_ENCPT"    , stdntMblNo);                      // 학생 핸드폰번호
            voDsMap.setValue("STDNT_TELNO"              , stdntTellNo);                     // 학생 전화번호
            voDsMap.setValue("STDNT_EML_ADDR_ENCPT"     , data.STDNT_EML_ADDR_ENCPT);       // 학생 이메일주소
            //voDsMap.setValue("STTY_AGT_EML_ADDR_ENCPT"        , data.REG_DAY);              // 학부모 주소
            voDsMap.setValue("STTY_AGT_CTTPC_TELNO"     , sttyAgtCttpcTelno);               // 학부모 핸드폰번호
            voDsMap.setValue("SCHULW_DSCNTC_CS_CN"      , data.STDNT_THNK_DSCNTC_CS);       // 학생이 생각하는 학업중단사유
            voDsMap.setValue("HNCFRT_HPE_COSE_NM"       , data.HNCFRT_HPE_COSE_NM);         // 희망진로
            voDsMap.setValue("ERR_INFO_DTL_CN"       , data.ERR_INFO_DTL_CN);               // 오류정보상세내용
                 
        }
        util.Control.redraw(app, 'grp1'); 
    }
}

/*
 * "목록" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "닫기" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    
    var btn7 = e.control;
    app.close();
    
}

// 생년월일 0000-00-00 변경
function dateForm(brdt){
    var dt = "";
    if(brdt.length == 8){
        dt = brdt.substr(0, 4) + "-" + brdt.substr(4, 2) + "-" + brdt.substr(6, 2);    
    } else {
        dt = brdt;
    }
    return dt;
}

// 전화번호 000-0000-0000 변경
function tellForm(tellNo){
    var telNo = "";
    if(tellNo.length == 11){
        telNo = tellNo.substr(0, 3) + "-" + tellNo.substr(3, 4) + "-" + tellNo.substr(7, 4);
    } else if(tellNo.length == 10){
        if(tellNo.substr(0, 2) == "02"){
            telNo = tellNo.substr(0, 2) + "-" + tellNo.substr(2, 4) + "-" + tellNo.substr(6, 4);    
        } else {
            telNo = tellNo.substr(0, 3) + "-" + tellNo.substr(3, 3) + "-" + tellNo.substr(6, 4);
        }
        
    } else {
        telNo = tellNo;
    }
    return telNo;
}