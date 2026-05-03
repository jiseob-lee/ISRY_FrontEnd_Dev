/************************************************
 * @파일명 : drmgs_spclamnglist_doc.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 17. 오후 3:35:04
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.Myeong.Hee
 * - 디자인 : lee.sangtek 2022-06-21
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var voInitValue = app.getHostProperty("initValue");
    
    console.log("특별관리 상세조회 시작 ::::::::::::::::" + voInitValue);
    
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        var selectData = voInitValue.selectData;
        util.DataMap.clear(app, "dmSpclaMngDtl");
        var voDsMap = app.lookup("dmSpclaMngDtl");
        
        console.log("selectData.length ::::::::::::::::" + selectData.length);
         
        if(selectData.length > 0) {
             
            var data    = selectData[0];
            var stdntMblNo          = tellForm(data.STDNT_MBL_TELNO_ENCPT); 
            var sttyAgtCttpcTelno   = tellForm(data.STTY_AGT_CTTPC_TELNO);
            
            voDsMap.setValue("LAST_MDFCN_DT"            , data.REG_DAY);                    // 업로드일시
            voDsMap.setValue("INDEX_SN"                 , data.INDEX_SN);                   // 순번
            voDsMap.setValue("STDNT_FLNM_ENCPT"         , data.FLNM);                       // 학생 성명
            voDsMap.setValue("STDNT_BRTH_YMD"           , data.BRDT);                       // 학생 생년월일
            voDsMap.setValue("ULD_RQSTDO_STTS_SE_CD"    , data.ULD_RQSTDO_STTS_SE_CD);      // 학업 중단종류
            voDsMap.setValue("STDNT_MBL_TELNO_ENCPT"    , stdntMblNo);                      // 학생 핸드폰번호
            voDsMap.setValue("STDNT_TELNO"              , data.STDNT_TELNO);                // 학생 전화번호
            voDsMap.setValue("STDNT_EML_ADDR_ENCPT"     , data.STDNT_EML_ADDR_ENCPT);       // 학생 이메일주소
//            voDsMap.setValue("STTY_AGT_EML_ADDR_ENCPT"        , data.REG_DAY);            // 학부모 주소
            voDsMap.setValue("STTY_AGT_CTTPC_TELNO"     , sttyAgtCttpcTelno);               // 학부모 핸드폰번호
            voDsMap.setValue("SCHULW_DSCNTC_CS_CN"      , data.STDNT_THNK_DSCNTC_CS);       // 학생이 생각하는 학업중단사유
            voDsMap.setValue("HNCFRT_HPE_COSE_NM"       , data.HNCFRT_HPE_COSE_NM);         // 희망진로
                 
        }
        
        
//        // 화면 구성시 필요한 데이터 조회
//        util.Submit.send(app, "subOnload", function(pbSuccess){
//            if(pbSuccess){
//                console.log("특별관리 상세조회  조회성공 ::::::::::::::: ");
//                
////                doList();
//            }
//        });
    
        

        util.Control.redraw(app, 'grp1'); 
    }
}

/*
 * "닫기" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn7Click(e){
    
    var btn7 = e.control;
    app.close();
    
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