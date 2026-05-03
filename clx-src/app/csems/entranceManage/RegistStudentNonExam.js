/************************************************
 * @파일명 : itgcm_sc_bas_31.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 3. 24. 오전 9:44:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

//=================================================================================
// [Function]
//=================================================================================     

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onIpbZipSearch(e){
    var ipbZip = e.control;
    //주소찾기
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(pcEmb) {
        var dialog = pcEmb.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            app.lookup("dmDefInfo").setValue("ZIP"     , returnValue.getValue("ZIP_NO")); //우편번호
            app.lookup("dmDefInfo").setValue("PST_ADDR", returnValue.getValue("ROAD_ADDR")); //우편주소
            app.lookup("dmDefInfo").setValue("DADDR"   , returnValue.getValue("DETAIL_ADDR")); //상세주소
            util.Control.redraw(app, "grp1");
            
        }
    });
    
}
